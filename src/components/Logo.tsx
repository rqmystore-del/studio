import Image from "next/image";

export function Logo({ className }: { className?: string }) {
  return (
    <Image 
      src="https://h.top4top.io/p_3602zn85t1.png" 
      alt="University Logo" 
      width={32} 
      height={32} 
      className={className || "h-8 w-8"} 
    />
  );
}
