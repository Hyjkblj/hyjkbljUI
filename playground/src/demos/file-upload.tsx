import { useState } from "react";
import { FileUpload } from "@registry/file-upload/file-upload";

export function FileUploadDemo() {
  const [last, setLast] = useState<string | null>(null);

  return (
    <div className="flex min-h-72 w-full flex-col items-center justify-center gap-6 px-6 py-16">
      <div className="w-full max-w-[533px]">
        <FileUpload
          onUploadComplete={(file) => setLast(`${file.name} · ${Math.round(file.size / 1024)} KB`)}
        />
      </div>
      <p className="text-center text-xs text-neutral-500">
        {last ? `已完成：${last}` : "拖入或点击选择文件 —— 只接受 PDF / JPG / PNG / XLSX，上限 8 MB。"}
      </p>
      <p className="max-w-md text-center text-xs text-neutral-500">
        进度条是四周的环形描边，从顶部中点开始顺时针增长。校验失败会在原位提示原因。
      </p>
    </div>
  );
}
