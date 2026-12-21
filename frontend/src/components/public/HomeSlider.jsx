import BannerSlider from './BannerSlider';
import SectionHeading from './SectionHeading';

function HomeSlider({ data }) {
  const { content = '', banners = [] } = data ?? {};
  return (
    <div className="container-page mt-2 block rounded-xl border-2 bg-yellow-100 p-4 pb-4">
      <SectionHeading title={data?.title || 'Hoạt động'} />
      <BannerSlider banners={banners} />
      <div className="mb-6 mt-6 flex items-center justify-center px-4">
        <p className="px-4 text-center text-justify text-lg text-ink-600 sm:text-base">{content}</p>
      </div>
      <div className="flex items-center justify-center">
        <a href={data?.viewHref || '/'} className="text-blue-500 hover:underline">
          Xem tất cả
        </a>{' '}
      </div>
    </div>
  );
}

export default HomeSlider;
