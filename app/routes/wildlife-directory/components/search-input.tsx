import { useSearchParams } from "react-router";

import debounce from "lodash.debounce";
import { Input } from "~/components/ui/input";
import { Search } from "lucide-react";

export function SearchInput() {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchTerm = searchParams.get("search") || "";
  const debouncedSetSearchParams = debounce(setSearchParams, 500);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;

    debouncedSetSearchParams((prev) => {
      if (value) {
        prev.set("search", value);
      } else {
        prev.delete("search");
      }
      return prev;
    });
  };

  return (
    <form method="get" className="flex-1 max-w-2xl">
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
        <Input
          key={searchTerm}
          type="text"
          placeholder="Search for an animal..."
          className="w-full pl-12 pr-4 py-4 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-text-muted"
          name="search"
          defaultValue={searchTerm}
          onChange={handleChange}
        />
      </div>
    </form>
  );
}
