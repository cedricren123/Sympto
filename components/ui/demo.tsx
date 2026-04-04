"use client";

import * as React from "react";
import { ListFilter } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import Filters, {
  AnimateChangeInHeight,
  Filter,
  FilterType,
  filterViewOptions,
  getDefaultOperator,
  getFilterOptions,
} from "@/components/ui/filters";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

type MenuToggleButtonProps = {
  open: boolean;
  onToggle: () => void;
};

function MenuToggleButton({ open, onToggle }: MenuToggleButtonProps) {
  return (
    <Button
      className="group rounded-2xl border-white/70 bg-white/88 text-slate-700 backdrop-blur-md hover:bg-white"
      variant="outline"
      size="icon"
      onClick={onToggle}
      aria-expanded={open}
      aria-label={open ? "Close side panel" : "Open side panel"}
    >
      <svg
        className="pointer-events-none"
        width={16}
        height={16}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M4 12L20 12"
          className="origin-center -translate-y-[7px] transition-all duration-300 [transition-timing-function:cubic-bezier(.5,.85,.25,1.1)] group-aria-expanded:translate-x-0 group-aria-expanded:translate-y-0 group-aria-expanded:rotate-[315deg]"
        />
        <path
          d="M4 12H20"
          className="origin-center transition-all duration-300 [transition-timing-function:cubic-bezier(.5,.85,.25,1.8)] group-aria-expanded:rotate-45"
        />
        <path
          d="M4 12H20"
          className="origin-center translate-y-[7px] transition-all duration-300 [transition-timing-function:cubic-bezier(.5,.85,.25,1.1)] group-aria-expanded:translate-y-0 group-aria-expanded:rotate-[135deg]"
        />
      </svg>
    </Button>
  );
}

type ComboboxDemoProps = {
  availableIllnesses: string[];
  filters: Filter[];
  setFilters: React.Dispatch<React.SetStateAction<Filter[]>>;
  totalReports: number;
  visibleReports: number;
};

function ComboboxDemo({
  availableIllnesses,
  filters,
  setFilters,
  totalReports,
  visibleReports,
}: ComboboxDemoProps) {
  const [open, setOpen] = React.useState(false);
  const [selectedView, setSelectedView] = React.useState<FilterType | null>(null);
  const [commandInput, setCommandInput] = React.useState("");
  const commandInputRef = React.useRef<HTMLInputElement>(null);

  function upsertFilter(type: FilterType, value: string) {
    setFilters((previousFilters) => {
      const existingFilter = previousFilters.find((filter) => filter.type === type);

      if (existingFilter) {
        const nextValues =
          type === FilterType.ILLNESS
            ? Array.from(new Set([...existingFilter.value, value]))
            : [value];
        const nextOperator = getDefaultOperator(type, nextValues);

        return previousFilters.map((filter) =>
          filter.id === existingFilter.id
            ? { ...filter, value: nextValues, operator: nextOperator }
            : filter,
        );
      }

      return [
        ...previousFilters,
        {
          id: crypto.randomUUID(),
          type,
          operator: getDefaultOperator(type, [value]),
          value: [value],
        },
      ];
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Filters filters={filters} setFilters={setFilters} availableIllnesses={availableIllnesses} />

      {filters.length > 0 ? (
        <Button
          variant="outline"
          size="sm"
          className="h-8 rounded-2xl border-slate-200 bg-slate-950 px-4 text-xs text-white shadow-sm transition hover:bg-slate-900 hover:text-white"
          onClick={() => setFilters([])}
        >
          Clear
        </Button>
      ) : null}

      <Popover
        open={open}
        onOpenChange={(nextOpen) => {
          setOpen(nextOpen);
          if (!nextOpen) {
            setTimeout(() => {
              setSelectedView(null);
              setCommandInput("");
            }, 150);
          }
        }}
      >
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            role="combobox"
            aria-expanded={open}
            size="sm"
            className={cn(
              "flex h-8 items-center gap-1.5 rounded-full text-xs text-slate-500 transition hover:text-slate-900",
              filters.length > 0 && "w-8 px-0",
            )}
          >
            <ListFilter className="size-3 shrink-0 text-muted-foreground transition-all group-hover:text-foreground" />
            {!filters.length ? "Filter" : null}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[220px] p-0">
          <AnimateChangeInHeight>
            <Command>
              <CommandInput
                placeholder={selectedView ?? "Filter..."}
                className="h-9"
                value={commandInput}
                onValueChange={setCommandInput}
                ref={commandInputRef}
              />
              <CommandList>
                <CommandEmpty>No results found.</CommandEmpty>
                {selectedView ? (
                  <CommandGroup>
                    {getFilterOptions(selectedView, availableIllnesses).map((filter) => (
                      <CommandItem
                        className="group flex items-center gap-2 text-muted-foreground"
                        key={filter.name}
                        value={filter.name}
                        onSelect={(currentValue) => {
                          upsertFilter(selectedView, currentValue);
                          setTimeout(() => {
                            setSelectedView(null);
                            setCommandInput("");
                          }, 150);
                          setOpen(false);
                        }}
                      >
                        {filter.icon}
                        <span className="text-accent-foreground">{filter.name}</span>
                        {filter.label ? (
                          <span className="ml-auto text-xs text-muted-foreground">{filter.label}</span>
                        ) : null}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                ) : (
                  filterViewOptions.map((group, index) => (
                    <React.Fragment key={index}>
                      <CommandGroup>
                        {group.map((filter) => (
                          <CommandItem
                            className="group flex items-center gap-2 text-muted-foreground"
                            key={filter.name}
                            value={filter.name}
                            onSelect={(currentValue) => {
                              setSelectedView(currentValue as FilterType);
                              setCommandInput("");
                              commandInputRef.current?.focus();
                            }}
                          >
                            {filter.icon}
                            <span className="text-accent-foreground">{filter.name}</span>
                          </CommandItem>
                        ))}
                      </CommandGroup>
                      {index < filterViewOptions.length - 1 ? <CommandSeparator /> : null}
                    </React.Fragment>
                  ))
                )}
              </CommandList>
            </Command>
          </AnimateChangeInHeight>
        </PopoverContent>
      </Popover>

      <div className="ml-0.5 shrink-0 whitespace-nowrap text-[11px] font-medium text-slate-500">
        Showing {visibleReports} of {totalReports}
      </div>
    </div>
  );
}

export { ComboboxDemo, MenuToggleButton };
