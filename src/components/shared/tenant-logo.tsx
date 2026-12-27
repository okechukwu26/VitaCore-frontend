import Image from "next/image";

type TenantLogoProps = {
  src?: string | null;
  alt?: string;
  className?: string;
  width?: number;
  height?: number;
};

export function TenantLogo({
  src,
  alt = "VitalCore",
  className = "",
  width = 160,
  height = 44,
}: TenantLogoProps) {
  return (
    <Image
      src={src || "/vitalcore-logo.svg"}
      alt={alt}
      width={width}
      height={height}
      unoptimized
      className={`object-contain ${className}`}
    />
  );
}
