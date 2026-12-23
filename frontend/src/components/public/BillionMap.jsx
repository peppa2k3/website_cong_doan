export default function BillionMap() {
  return (
    <div className="w-full overflow-hidden rounded-xl">
      <iframe
        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d4648.755895163714!2d106.34322429999999!3d11.1325971!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x310b3a74f35fc20b%3A0x80060a2304635a26!2sC%C3%94NG%20TY%20TNHH%20BILLION%20INDUSTRIAL%20VI%E1%BB%86T%20NAM!5e1!3m2!1svi!2s!4v1797928814436!5m2!1svi!2s"
        width="600"
        height="450"
        style={{ border: 0, width: '100%', minHeight: '360px' }}
        allowFullScreen
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        title="Bản đồ CÔNG TY TNHH BILLION INDUSTRIAL VIỆT NAM"
      />
    </div>
  );
}
