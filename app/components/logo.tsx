import { cn } from "~/lib/utils";

const Logo = ({ className }: { className?: string }) => (
  <div className={cn("flex items-center gap-2", className)}>
    <span
      aria-hidden="true"
      className="h-8 w-8 shrink-0 bg-foreground"
      style={{
        maskImage: "url(/juniper.svg)",
        maskRepeat: "no-repeat",
        maskPosition: "center",
        maskSize: "contain",
        WebkitMaskImage: "url(/juniper.svg)",
        WebkitMaskRepeat: "no-repeat",
        WebkitMaskPosition: "center",
        WebkitMaskSize: "contain",
      }}
    />
    <img
      src="/logo-light.png"
      alt="Juniper"
      className="h-5 w-auto object-contain block dark:hidden group-data-[collapsible=icon]:hidden"
    />
    <img
      src="/logo-dark.png"
      alt="Juniper"
      aria-hidden="true"
      className="h-5 w-auto object-contain hidden dark:block dark:group-data-[collapsible=icon]:hidden"
    />
  </div>
);

export default Logo;
