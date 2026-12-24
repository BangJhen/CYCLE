export default function BrandMark({ size = 38, className = "" }) {
  return (
    <img
      src="/images/cycle-logo.png"
      alt="Logo CYCLE"
      width={size}
      height={size}
      style={{ width: size, height: "auto" }}
      className={`select-none object-contain drop-shadow-[0_6px_16px_rgba(214,51,108,0.2)] ${className}`}
    />
  );
}
