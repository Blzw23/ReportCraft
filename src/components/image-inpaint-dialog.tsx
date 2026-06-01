import { useEffect, useRef, useState } from "react";
import { getAdapter } from "../lib/ai";
import type { GenerateResult } from "../lib/ai/types";
import type { AiProvider } from "../types";
import { createInpaintMaskImageData } from "../lib/inpaint-mask";

type ImageEditTarget = {
  getPos: () => number;
  content: string;
  title?: string;
};

type ImageInpaintDialogProps = {
  open: boolean;
  providers: AiProvider[];
  target: ImageEditTarget | null;
  onClose: () => void;
  onApply: (content: string) => void;
};

type Tool = "lasso" | "brush" | "eraser";
type Point = {
  x: number;
  y: number;
};

function imageToBlob(src: string): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const context = canvas.getContext("2d");
      if (!context) {
        reject(new Error("无法读取图片。"));
        return;
      }
      context.drawImage(image, 0, 0);
      canvas.toBlob((blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error("无法转换图片。"));
        }
      }, "image/png");
    };
    image.onerror = () => reject(new Error("图片加载失败，可能是跨域图片不允许编辑。"));
    image.src = src;
  });
}

function inpaintMaskCanvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const context = canvas.getContext("2d");
    if (!context) {
      reject(new Error("无法读取 mask。"));
      return;
    }

    const maskCanvas = document.createElement("canvas");
    maskCanvas.width = canvas.width;
    maskCanvas.height = canvas.height;
    const maskContext = maskCanvas.getContext("2d");
    if (!maskContext) {
      reject(new Error("无法生成 mask。"));
      return;
    }

    maskContext.putImageData(
      createInpaintMaskImageData(context.getImageData(0, 0, canvas.width, canvas.height)),
      0,
      0
    );

    maskCanvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error("无法生成 mask。"));
      }
    }, "image/png");
  });
}

export function ImageInpaintDialog(props: ImageInpaintDialogProps) {
  const imageCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const maskCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const lassoCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [prompt, setPrompt] = useState("重绘选中的区域，保持整体风格一致。");
  const [tool, setTool] = useState<Tool>("lasso");
  const [brushSize, setBrushSize] = useState(42);
  const [scale, setScale] = useState(1);
  const [isDrawing, setIsDrawing] = useState(false);
  const [lassoPoints, setLassoPoints] = useState<Point[]>([]);
  const [history, setHistory] = useState<ImageData[]>([]);
  const [result, setResult] = useState<GenerateResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const provider = props.providers[0];
  const imageModel = provider?.models.find((model) => model.capabilities.includes("image"));

  useEffect(() => {
    if (!props.open || !props.target) {
      return;
    }

    setResult(null);
    setError(null);

    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => {
      const imageCanvas = imageCanvasRef.current;
      const maskCanvas = maskCanvasRef.current;
      if (!imageCanvas || !maskCanvas) {
        return;
      }

      const maxWidth = 780;
      const nextScale = Math.min(1, maxWidth / image.naturalWidth);
      setScale(nextScale);

      imageCanvas.width = image.naturalWidth;
      imageCanvas.height = image.naturalHeight;
      maskCanvas.width = image.naturalWidth;
      maskCanvas.height = image.naturalHeight;
      if (lassoCanvasRef.current) {
        lassoCanvasRef.current.width = image.naturalWidth;
        lassoCanvasRef.current.height = image.naturalHeight;
      }

      imageCanvas.getContext("2d")?.drawImage(image, 0, 0);
      maskCanvas.getContext("2d")?.clearRect(0, 0, maskCanvas.width, maskCanvas.height);
      lassoCanvasRef.current?.getContext("2d")?.clearRect(0, 0, image.naturalWidth, image.naturalHeight);
      setLassoPoints([]);
      setHistory([]);
    };
    image.onerror = () => setError("图片加载失败，可能是跨域图片不允许编辑。");
    image.src = props.target.content;
  }, [props.open, props.target]);

  if (!props.open || !props.target) {
    return null;
  }

  const target = props.target;

  const saveHistory = () => {
    const canvas = maskCanvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) {
      return;
    }
    setHistory((items) => [...items.slice(-12), context.getImageData(0, 0, canvas.width, canvas.height)]);
  };

  const getCanvasPoint = (clientX: number, clientY: number): Point | null => {
    const canvas = maskCanvasRef.current;
    if (!canvas) {
      return null;
    }

    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height
    };
  };

  const drawLassoPreview = (points: Point[]) => {
    const canvas = lassoCanvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) {
      return;
    }

    context.clearRect(0, 0, canvas.width, canvas.height);
    if (points.length < 2) {
      return;
    }

    context.save();
    context.lineWidth = Math.max(4, canvas.width / 220);
    context.strokeStyle = "rgba(116, 86, 220, 0.9)";
    context.fillStyle = "rgba(116, 86, 220, 0.18)";
    context.lineJoin = "round";
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(points[0].x, points[0].y);
    points.slice(1).forEach((point) => context.lineTo(point.x, point.y));
    context.stroke();
    if (points.length > 8) {
      context.closePath();
      context.fill();
    }
    context.restore();
  };

  const commitLasso = (points: Point[]) => {
    const maskCanvas = maskCanvasRef.current;
    const maskContext = maskCanvas?.getContext("2d");
    const lassoCanvas = lassoCanvasRef.current;
    const lassoContext = lassoCanvas?.getContext("2d");
    if (!maskCanvas || !maskContext || points.length < 3) {
      lassoContext?.clearRect(0, 0, lassoCanvas?.width ?? 0, lassoCanvas?.height ?? 0);
      return;
    }

    maskContext.save();
    maskContext.globalCompositeOperation = "source-over";
    maskContext.fillStyle = "rgba(116, 86, 220, 0.62)";
    maskContext.beginPath();
    maskContext.moveTo(points[0].x, points[0].y);
    points.slice(1).forEach((point) => maskContext.lineTo(point.x, point.y));
    maskContext.closePath();
    maskContext.fill();
    maskContext.restore();
    lassoContext?.clearRect(0, 0, lassoCanvas?.width ?? 0, lassoCanvas?.height ?? 0);
  };

  const drawAt = (clientX: number, clientY: number) => {
    const canvas = maskCanvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) {
      return;
    }

    const point = getCanvasPoint(clientX, clientY);
    if (!point) {
      return;
    }

    context.globalCompositeOperation = tool === "brush" ? "source-over" : "destination-out";
    context.fillStyle = "rgba(116, 86, 220, 0.62)";
    context.beginPath();
    context.arc(point.x, point.y, brushSize / 2, 0, Math.PI * 2);
    context.fill();
  };

  const handleGenerate = async () => {
    if (!provider || !imageModel) {
      setError("当前没有可用的图片模型。");
      return;
    }

    const maskCanvas = maskCanvasRef.current;
    if (!maskCanvas) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const adapter = getAdapter(provider);
      if (!adapter.editImage) {
        throw new Error("当前 provider 暂不支持局部重绘。");
      }

      const nextResult = await adapter.editImage({
        provider,
        model: imageModel,
        image: await imageToBlob(target.content),
        mask: await inpaintMaskCanvasToBlob(maskCanvas),
        prompt
      });
      setResult(nextResult);
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "局部重绘失败。");
    } finally {
      setIsLoading(false);
    }
  };

  const clearMask = () => {
    const canvas = maskCanvasRef.current;
    const context = canvas?.getContext("2d");
    if (canvas && context) {
      saveHistory();
      context.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  const undo = () => {
    const previous = history.at(-1);
    const canvas = maskCanvasRef.current;
    const context = canvas?.getContext("2d");
    if (previous && context) {
      context.putImageData(previous, 0, 0);
      setHistory((items) => items.slice(0, -1));
    }
  };

  return (
    <div className="modal-backdrop image-edit-backdrop" role="presentation" onClick={props.onClose}>
      <div className="image-edit-dialog" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
        <header className="image-edit-dialog__header">
          <div>
            <div className="ai-panel__eyebrow">Image Edit</div>
            <h2>局部重绘</h2>
          </div>
          <button className="toolbar__button" type="button" onClick={props.onClose}>
            关闭
          </button>
        </header>

        <div className="image-edit-dialog__body">
          <div className="image-edit-canvas-wrap" style={{ width: `${(imageCanvasRef.current?.width ?? 720) * scale}px` }}>
            <canvas ref={imageCanvasRef} className="image-edit-canvas" style={{ width: "100%" }} />
            <canvas
              ref={maskCanvasRef}
              className="image-edit-mask"
              style={{ width: "100%" }}
              onMouseDown={(event) => {
                saveHistory();
                setIsDrawing(true);
                const point = getCanvasPoint(event.clientX, event.clientY);
                if (tool === "lasso" && point) {
                  setLassoPoints([point]);
                  drawLassoPreview([point]);
                  return;
                }
                drawAt(event.clientX, event.clientY);
              }}
              onMouseMove={(event) => {
                if (!isDrawing) {
                  return;
                }
                if (tool === "lasso") {
                  const point = getCanvasPoint(event.clientX, event.clientY);
                  if (!point) {
                    return;
                  }
                  const nextPoints = [...lassoPoints, point];
                  setLassoPoints(nextPoints);
                  drawLassoPreview(nextPoints);
                } else {
                  drawAt(event.clientX, event.clientY);
                }
              }}
              onMouseUp={() => {
                if (tool === "lasso") {
                  commitLasso(lassoPoints);
                  setLassoPoints([]);
                }
                setIsDrawing(false);
              }}
              onMouseLeave={() => {
                if (tool === "lasso" && isDrawing) {
                  commitLasso(lassoPoints);
                  setLassoPoints([]);
                }
                setIsDrawing(false);
              }}
            />
            <canvas ref={lassoCanvasRef} className="image-edit-lasso" style={{ width: "100%" }} />
          </div>

          <aside className="image-edit-controls">
            <div className="image-edit-controls__row">
              <button className={tool === "lasso" ? "toolbar__button toolbar__button--active" : "toolbar__button"} type="button" onClick={() => setTool("lasso")}>
                圈选
              </button>
              <button className={tool === "brush" ? "toolbar__button toolbar__button--active" : "toolbar__button"} type="button" onClick={() => setTool("brush")}>
                画笔
              </button>
              <button className={tool === "eraser" ? "toolbar__button toolbar__button--active" : "toolbar__button"} type="button" onClick={() => setTool("eraser")}>
                橡皮
              </button>
            </div>
            <label className="field">
              笔刷大小
              <input type="range" min="8" max="120" value={brushSize} onChange={(event) => setBrushSize(Number(event.target.value))} />
            </label>
            <label className="field">
              缩放
              <input type="range" min="0.35" max="1" step="0.05" value={scale} onChange={(event) => setScale(Number(event.target.value))} />
            </label>
            <div className="image-edit-controls__row">
              <button className="toolbar__button" type="button" onClick={undo}>
                撤销
              </button>
              <button className="toolbar__button" type="button" onClick={clearMask}>
                清空
              </button>
            </div>
            <label className="field">
              描述
              <textarea rows={5} value={prompt} onChange={(event) => setPrompt(event.target.value)} />
            </label>
            <button className="toolbar__button toolbar__button--primary" type="button" onClick={handleGenerate}>
              {isLoading ? "重绘中..." : "生成预览"}
            </button>
            {error ? <div className="ai-panel__error">{error}</div> : null}
            {result ? (
              <div className="image-edit-result">
                <img src={result.content} alt="局部重绘结果" />
                <button className="toolbar__button toolbar__button--primary" type="button" onClick={() => props.onApply(result.content)}>
                  替换图片
                </button>
              </div>
            ) : null}
          </aside>
        </div>
      </div>
    </div>
  );
}
