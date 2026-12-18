import ThreeDPhotoCarousel from "@registry/three-d-carousel/three-d-carousel";

export function ThreeDPhotoCarouselDemo() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col items-center gap-4 px-6 py-10">
      <div className="w-full">
        <div className="flex min-h-[500px] flex-col justify-center space-y-4 rounded-lg border border-dashed border-neutral-300 dark:border-neutral-700">
          <div className="p-2">
            <ThreeDPhotoCarousel />
          </div>
        </div>
      </div>
      <p className="text-center text-xs leading-relaxed text-neutral-500">
        照片排成一个圆柱形 3D 轮播，左右拖拽可以旋转，点击任意一张会放大展示，再点一次或点空白处关闭。
        默认图片来自 picsum.photos，使用自己的图片时改组件里的 keywords / 图片列表即可。
      </p>
    </div>
  );
}
