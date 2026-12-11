import { useRouteLoaderData, useSearchParams, useSubmit } from "react-router";
import { useMemo, useRef, useState } from "react";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
  SheetTrigger,
} from "~/components/ui/sheet";
import { Filter } from "lucide-react";
import { Button } from "~/components/ui/button";
import { Label } from "~/components/ui/label";
import { Checkbox } from "~/components/ui/checkbox";
import type { Regions } from "~/data/regions.server";
import type { Classes } from "~/data/classes.server";

export function WildlifeFilters() {
  const ref = useRef<HTMLDivElement>(null);
  const [searchParams] = useSearchParams();
  const searchTerm = searchParams.get("search") || null;
  const [open, setOpen] = useState(false);
  const submit = useSubmit();
  const loaderData = useRouteLoaderData(
    "routes/wildlife-directory/wildlife-directory.index.route"
  );
  const { classes, regions } = loaderData as {
    classes: Classes;
    regions: Regions;
  };

  const searchParamClasses =
    searchParams.getAll("classes").filter(Boolean) || [];
  const searchParamRegions =
    searchParams.getAll("regions").filter(Boolean) || [];

  const [selectedClasses, setSelectedClasses] =
    useState<string[]>(searchParamClasses);
  const [selectedRegions, setSelectedRegions] =
    useState<string[]>(searchParamRegions);

  const currentFilterCount = useMemo(() => {
    return searchParamClasses.length + searchParamRegions.length;
  }, [searchParamClasses, searchParamRegions]);

  const handleClassChange = (classId: string, checked: boolean) => {
    if (checked) {
      setSelectedClasses([...selectedClasses, classId]);
    } else {
      setSelectedClasses(selectedClasses.filter((id) => id !== classId));
    }
  };

  const handleRegionChange = (regionId: string, checked: boolean) => {
    if (checked) {
      setSelectedRegions([...selectedRegions, regionId]);
    } else {
      setSelectedRegions(selectedRegions.filter((id) => id !== regionId));
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const formData = new FormData();

    selectedClasses.forEach((classId) => {
      formData.append("classes", classId);
    });
    selectedRegions.forEach((regionId) => {
      formData.append("regions", regionId);
    });
    if (searchTerm) {
      formData.append("search", searchTerm);
    }
    submit(formData, { method: "GET" });
    setOpen(false);
  };

  return (
    <div ref={ref} className="relative">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon-lg">
            <Filter className="w-6 h-6" />
            {currentFilterCount > 0 && (
              <span className="absolute -top-1 -right-1 px-1.5 py-0.5 text-xs bg-foreground text-background rounded-full min-w-[20px] text-center">
                {currentFilterCount}
              </span>
            )}
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-full sm:max-w-md p-0">
          <SheetHeader className="border-b border-border p-4">
            <SheetTitle className="flex items-center gap-2">
              <Filter className="w-5 h-5" />
              <span>Filters</span>
              {currentFilterCount > 0 && (
                <span className="text-sm text-text-muted font-normal">
                  ({currentFilterCount})
                </span>
              )}
            </SheetTitle>
          </SheetHeader>

          <form
            className="p-4 overflow-y-auto space-y-2"
            method="get"
            onSubmit={handleSubmit}
          >
            <Label className="text-lg font-medium">Class</Label>
            <div className="flex flex-col gap-2">
              {classes.map((classItem) => (
                <div
                  key={classItem._id}
                  className="flex items-center space-x-2"
                >
                  {selectedClasses.includes(classItem._id) && (
                    <input type="hidden" name="classes" value={classItem._id} />
                  )}
                  <Checkbox
                    name="classes"
                    defaultChecked={selectedClasses.includes(classItem._id)}
                    onCheckedChange={(checked) =>
                      handleClassChange(classItem._id, checked === true)
                    }
                  />
                  <Label key={classItem._id}>{classItem.commonName}</Label>
                </div>
              ))}
            </div>
            <Label className="text-lg font-medium">Region</Label>
            <div className="flex flex-col gap-2">
              {regions.map((regionItem) => (
                <div
                  key={regionItem._id}
                  className="flex items-center space-x-2"
                >
                  {selectedRegions.includes(regionItem._id) && (
                    <input
                      type="hidden"
                      name="regions"
                      value={regionItem._id}
                    />
                  )}
                  <Checkbox
                    name="regions"
                    defaultChecked={selectedRegions.includes(regionItem._id)}
                    onCheckedChange={(checked) =>
                      handleRegionChange(regionItem._id, checked === true)
                    }
                  />
                  <Label key={regionItem._id}>{regionItem.name}</Label>
                </div>
              ))}
            </div>

            <SheetFooter className="border-t border-border p-4">
              <Button
                className="w-full"
                size="lg"
                variant="secondary"
                type="submit"
              >
                Apply Filters
              </Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}
