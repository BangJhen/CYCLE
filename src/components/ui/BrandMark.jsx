export default function BrandMark({ size = 38, className = "" }) {
  return (
    <img
      src="/images/cycle-logo.png"
      alt="Logo CYCLE"
      width={size}
      height={size}
      style={{ width: size, height: "auto" }}
      className={`select-none rounded-full object-contain drop-shadow-[0_6px_14px_rgba(232,76,122,0.2)] ${className}`}
    />
  );
}
