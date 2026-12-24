export default function BrandMark({ size = 38, className = "" }) {
  return (
    <img
      src="/images/anindya-logo.png"
      alt="Logo Anindya"
      width={size}
      height={size}
      style={{ width: size, height: "auto" }}
      className={`select-none object-contain drop-shadow-[0_6px_14px_rgba(232,76,122,0.2)] ${className}`}
    />
  );
}
