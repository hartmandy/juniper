import { useEffect, useState } from "react";
import { Moon, Sun, Monitor } from "lucide-react";
import { useFetcher } from "react-router";
import { useColorScheme } from "~/hooks/use-color-scheme";
import { Tabs, TabsList, TabsTrigger } from "~/components/ui/tabs";

export function ThemeToggle() {
  const fetcher = useFetcher();
  const { colorScheme } = useColorScheme();
  const [selected, setSelected] = useState<string>(colorScheme ?? "system");

  useEffect(() => {
    if (colorScheme) setSelected(colorScheme);
  }, [colorScheme]);

  const handleSubmit = (value: string) => {
    setSelected(value);
    if (typeof document !== "undefined") {
      const html = document.documentElement;
      html.classList.remove("light", "dark", "system");
      html.classList.add(value);
    }
    fetcher.submit(
      { "color-scheme": value },
      {
        method: "post",
        action: "/api/theme",
      }
    );
  };

  return (
    <div>
      <Tabs value={selected} onValueChange={handleSubmit}>
        <TabsList className="">
          <TabsTrigger value="light">
            <Sun />
          </TabsTrigger>
          <TabsTrigger value="dark">
            <Moon />
          </TabsTrigger>
          <TabsTrigger value="system">
            <Monitor />
          </TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  );
}
