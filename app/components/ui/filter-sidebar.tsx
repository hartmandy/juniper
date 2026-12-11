import { useState } from "react";
import {
  X,
  Filter,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { cn } from "~/lib/utils";

export interface FilterOption {
  label: string;
  value: string;
  count?: number;
}

export interface FilterGroup {
  title: string;
  key: string;
  options: FilterOption[];
  type?: "checkbox" | "single";
}

interface FilterSidebarProps {
  groups: FilterGroup[];
  selectedFilters: Record<string, string[]>;
  onFilterChange: (key: string, values: string[]) => void;
  onClearAll: () => void;
  className?: string;
  isOpen?: boolean;
  onToggle?: () => void;
}

export function FilterSidebar({
  groups,
  selectedFilters,
  onFilterChange,
  onClearAll,
  className,
  isOpen = true,
  onToggle,
}: FilterSidebarProps) {
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(
    new Set(groups.map((g) => g.key))
  );

  const toggleGroup = (key: string) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const toggleFilter = (groupKey: string, value: string) => {
    const current = selectedFilters[groupKey] || [];
    const group = groups.find((g) => g.key === groupKey);

    if (group?.type === "single") {
      // Single select - replace value
      onFilterChange(groupKey, current.includes(value) ? [] : [value]);
    } else {
      // Multi-select (checkbox) - toggle value
      if (current.includes(value)) {
        onFilterChange(
          groupKey,
          current.filter((v) => v !== value)
        );
      } else {
        onFilterChange(groupKey, [...current, value]);
      }
    }
  };

  const activeFilterCount = Object.values(selectedFilters).reduce(
    (sum, filters) => sum + filters.length,
    0
  );

  if (!isOpen && onToggle) {
    return (
      <div className={cn("flex flex-col items-center", className)}>
        <button
          onClick={onToggle}
          className="p-2 hover:bg-background-muted rounded-lg transition-colors relative"
          aria-label="Open filters"
        >
          <ChevronRight className="w-5 h-5" />
          {activeFilterCount > 0 && (
            <span className="absolute -top-1 -right-1 px-1.5 py-0.5 text-xs bg-foreground text-background rounded-full min-w-[18px] text-center">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col gap-6", className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5" />
          <h2 className="text-lg font-semibold">Filters</h2>
          {activeFilterCount > 0 && (
            <span className="text-sm text-text-muted">
              ({activeFilterCount})
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {activeFilterCount > 0 && (
            <button
              onClick={onClearAll}
              className="text-sm text-text-muted hover:text-text transition-colors"
            >
              Clear all
            </button>
          )}
          {onToggle && (
            <button
              onClick={onToggle}
              className="p-1 hover:bg-background-muted rounded transition-colors"
              aria-label="Close filters"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Filter Groups */}
      <div className="flex flex-col gap-4">
        {groups.map((group) => {
          const isExpanded = expandedGroups.has(group.key);
          const selectedCount = (selectedFilters[group.key] || []).length;

          return (
            <div
              key={group.key}
              className="border-b border-border pb-4 last:border-0"
            >
              {/* Group Header */}
              <button
                onClick={() => toggleGroup(group.key)}
                className="w-full flex items-center justify-between mb-3 hover:text-text-muted transition-colors"
              >
                <span className="font-medium">
                  {group.title}
                  {selectedCount > 0 && (
                    <span className="ml-2 text-sm text-text-muted">
                      ({selectedCount})
                    </span>
                  )}
                </span>
                <ChevronDown
                  className={cn(
                    "w-4 h-4 transition-transform",
                    isExpanded ? "rotate-180" : ""
                  )}
                />
              </button>

              {/* Group Options */}
              {isExpanded && (
                <div className="flex flex-col gap-2">
                  {group.options.map((option) => {
                    const isSelected = (
                      selectedFilters[group.key] || []
                    ).includes(option.value);
                    const inputType =
                      group.type === "single" ? "radio" : "checkbox";

                    return (
                      <label
                        key={option.value}
                        className="flex items-center gap-2 cursor-pointer hover:text-text-muted transition-colors group"
                      >
                        <input
                          type={inputType}
                          name={group.key}
                          checked={isSelected}
                          onChange={() => toggleFilter(group.key, option.value)}
                          className="w-4 h-4 rounded border-border text-text focus:ring-2 focus:ring-text/20"
                        />
                        <span className="flex-1 text-sm">{option.label}</span>
                        {option.count !== undefined && (
                          <span className="text-xs text-text-muted">
                            {option.count}
                          </span>
                        )}
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function MobileFilterSheet({
  groups,
  selectedFilters,
  onFilterChange,
  onClearAll,
  open,
  onOpenChange,
}: FilterSidebarProps & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  if (!open) return null;

  const activeFilterCount = Object.values(selectedFilters).reduce(
    (sum, filters) => sum + filters.length,
    0
  );

  return (
    <div className="fixed inset-0 z-50 bg-background">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5" />
          <h2 className="text-lg font-semibold">Filters</h2>
          {activeFilterCount > 0 && (
            <span className="text-sm text-text-muted">
              ({activeFilterCount})
            </span>
          )}
        </div>
        <button
          onClick={() => onOpenChange(false)}
          className="p-2 hover:bg-background-muted rounded-lg transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Filters */}
      <div
        className="p-4 overflow-y-auto"
        style={{ height: "calc(100vh - 140px)" }}
      >
        <FilterSidebar
          groups={groups}
          selectedFilters={selectedFilters}
          onFilterChange={onFilterChange}
          onClearAll={onClearAll}
        />
      </div>

      {/* Footer */}
      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-border bg-background">
        <button
          onClick={() => onOpenChange(false)}
          className="w-full py-3 bg-foreground text-background rounded-lg font-semibold hover:opacity-90 transition-opacity"
        >
          Show Results
        </button>
      </div>
    </div>
  );
}
