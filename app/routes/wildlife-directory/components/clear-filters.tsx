import { X } from "lucide-react";
import { useSearchParams } from "react-router";
import { Button } from "~/components/ui/button";

export function ClearFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  const hasParams = searchParams.size > 0;

  const handleClearFilters = () => {
    setSearchParams({});
  };

  if (!hasParams) {
    return null;
  }

  return (
    <Button variant="ghost" onClick={handleClearFilters}>
      clear
      <X className="w-6 h-6" />
    </Button>
  );
}
