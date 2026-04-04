"use client";

import { Dispatch, SetStateAction, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  CalendarRange,
  Check,
  CircleDashed,
  Stethoscope,
  Tag,
  TimerReset,
  X,
} from "lucide-react";

import { Checkbox } from "@/components/ui/checkbox";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface AnimateChangeInHeightProps {
  children: React.ReactNode;
  className?: string;
}

export const AnimateChangeInHeight: React.FC<AnimateChangeInHeightProps> = ({
  children,
  className,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [height, setHeight] = useState<number | "auto">("auto");

  useEffect(() => {
    if (!containerRef.current) return undefined;

    const resizeObserver = new ResizeObserver((entries) => {
      const observedHeight = entries[0]?.contentRect.height;
      if (observedHeight != null) {
        setHeight(observedHeight);
      }
    });

    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <motion.div
      className={cn(className, "overflow-hidden")}
      style={{ height }}
      animate={{ height }}
      transition={{ duration: 0.12, ease: "easeInOut" }}
    >
      <div ref={containerRef}>{children}</div>
    </motion.div>
  );
};

export enum FilterType {
  ILLNESS = "Illness",
  TIMEFRAME = "Time frame",
  REPORT_TYPE = "Report type",
}

export enum FilterOperator {
  IS = "is",
  IS_NOT = "is not",
  IS_ANY_OF = "is any of",
}

export enum Timeframe {
  PAST_24_HOURS = "Past 24 hours",
  PAST_7_DAYS = "Past 7 days",
  PAST_30_DAYS = "Past 30 days",
  PAST_90_DAYS = "Past 90 days",
  ALL_TIME = "All time",
}

export enum ReportTypeOption {
  KNOWN_ILLNESS = "Known illness",
  UNSPECIFIED_SYMPTOMS = "Unspecified symptoms",
}

export type FilterOption = {
  name: string;
  icon: React.ReactNode | undefined;
  label?: string;
};

export type Filter = {
  id: string;
  type: FilterType;
  operator: FilterOperator;
  value: string[];
};

export const filterViewOptions: FilterOption[][] = [
  [
    {
      name: FilterType.ILLNESS,
      icon: <Stethoscope className="size-3.5" />,
    },
    {
      name: FilterType.TIMEFRAME,
      icon: <CalendarRange className="size-3.5" />,
    },
  ],
  [
    {
      name: FilterType.REPORT_TYPE,
      icon: <CircleDashed className="size-3.5" />,
    },
  ],
];

const illnessSwatches = [
  "bg-sky-500",
  "bg-emerald-500",
  "bg-rose-500",
  "bg-amber-500",
  "bg-violet-500",
  "bg-cyan-500",
];

function illnessSwatchClass(illness: string) {
  let hash = 0;
  for (const character of illness) {
    hash = (hash * 31 + character.charCodeAt(0)) % illnessSwatches.length;
  }
  return illnessSwatches[Math.abs(hash) % illnessSwatches.length];
}

function illnessOption(name: string): FilterOption {
  return {
    name,
    icon: <span className={cn("size-2.5 rounded-full", illnessSwatchClass(name))} />,
  };
}

const timeframeOptions: FilterOption[] = Object.values(Timeframe).map((value) => ({
  name: value,
  icon: <TimerReset className="size-3.5 text-muted-foreground" />,
}));

const reportTypeOptions: FilterOption[] = [
  {
    name: ReportTypeOption.KNOWN_ILLNESS,
    icon: <Stethoscope className="size-3.5 text-emerald-500" />,
  },
  {
    name: ReportTypeOption.UNSPECIFIED_SYMPTOMS,
    icon: <CircleDashed className="size-3.5 text-slate-500" />,
  },
];

export function getFilterOptions(filterType: FilterType, availableIllnesses: string[]): FilterOption[] {
  switch (filterType) {
    case FilterType.ILLNESS:
      return availableIllnesses.map((illness) => illnessOption(illness));
    case FilterType.TIMEFRAME:
      return timeframeOptions;
    case FilterType.REPORT_TYPE:
      return reportTypeOptions;
    default:
      return [];
  }
}

export function getDefaultOperator(filterType: FilterType, filterValues: string[]): FilterOperator {
  return filterOperators({ filterType, filterValues })[0] ?? FilterOperator.IS;
}

function findOption(filterType: FilterType, value: string, availableIllnesses: string[]) {
  return getFilterOptions(filterType, availableIllnesses).find((option) => option.name === value);
}

function FilterIcon({
  type,
  filterType,
  availableIllnesses,
}: {
  type: string;
  filterType?: FilterType;
  availableIllnesses?: string[];
}) {
  if (filterType && availableIllnesses) {
    return findOption(filterType, type, availableIllnesses)?.icon;
  }

  switch (type) {
    case FilterType.ILLNESS:
      return <Stethoscope className="size-3.5" />;
    case FilterType.TIMEFRAME:
      return <CalendarRange className="size-3.5" />;
    case FilterType.REPORT_TYPE:
      return <Tag className="size-3.5" />;
    default:
      return <span className={cn("size-2.5 rounded-full", illnessSwatchClass(type))} />;
  }
}

function filterOperators({
  filterType,
  filterValues,
}: {
  filterType: FilterType;
  filterValues: string[];
}) {
  switch (filterType) {
    case FilterType.ILLNESS:
      return filterValues.length > 1
        ? [FilterOperator.IS_ANY_OF, FilterOperator.IS_NOT]
        : [FilterOperator.IS, FilterOperator.IS_NOT];
    case FilterType.TIMEFRAME:
      return [FilterOperator.IS];
    case FilterType.REPORT_TYPE:
      return [FilterOperator.IS, FilterOperator.IS_NOT];
    default:
      return [FilterOperator.IS];
  }
}

const FilterOperatorDropdown = ({
  filterType,
  operator,
  filterValues,
  setOperator,
}: {
  filterType: FilterType;
  operator: FilterOperator;
  filterValues: string[];
  setOperator: (operator: FilterOperator) => void;
}) => {
  const operators = filterOperators({ filterType, filterValues });
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="rounded-full bg-slate-950 px-3 py-1.5 text-white/70 shadow-sm transition hover:bg-slate-900 hover:text-white">
        {operator}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-fit min-w-fit">
        {operators.map((nextOperator) => (
          <DropdownMenuItem key={nextOperator} onClick={() => setOperator(nextOperator)}>
            {nextOperator}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

const FilterValueCombobox = ({
  filterType,
  filterValues,
  setFilterValues,
  availableIllnesses,
  multiSelect,
}: {
  filterType: FilterType;
  filterValues: string[];
  setFilterValues: (filterValues: string[]) => void;
  availableIllnesses: string[];
  multiSelect: boolean;
}) => {
  const [open, setOpen] = useState(false);
  const [commandInput, setCommandInput] = useState("");
  const commandInputRef = useRef<HTMLInputElement>(null);
  const options = getFilterOptions(filterType, availableIllnesses);
  const nonSelectedValues = options.filter((option) => !filterValues.includes(option.name));

  return (
    <Popover
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) {
          setTimeout(() => {
            setCommandInput("");
          }, 150);
        }
      }}
    >
      <PopoverTrigger className="rounded-full bg-slate-950 px-3 py-1.5 text-white/80 shadow-sm transition hover:bg-slate-900 hover:text-white">
        <div className="flex items-center gap-1.5">
          {multiSelect ? (
            <div className="flex items-center -space-x-1.5">
              <AnimatePresence mode="popLayout">
                {filterValues.slice(0, 3).map((value) => (
                  <motion.div
                    key={value}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.16 }}
                  >
                    <FilterIcon type={value} filterType={filterType} availableIllnesses={availableIllnesses} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          ) : (
            <FilterIcon type={filterValues[0] ?? ""} filterType={filterType} availableIllnesses={availableIllnesses} />
          )}
          {multiSelect ? (filterValues.length === 1 ? filterValues[0] : `${filterValues.length} selected`) : filterValues[0]}
        </div>
      </PopoverTrigger>

      <PopoverContent className="w-[220px] p-0">
        <AnimateChangeInHeight>
          <Command>
            <CommandInput
              ref={commandInputRef}
              placeholder={filterType}
              className="h-9"
              value={commandInput}
              onValueChange={setCommandInput}
            />
            <CommandList>
              <CommandEmpty>No results found.</CommandEmpty>
              {multiSelect && filterValues.length > 0 ? (
                <>
                  <CommandGroup>
                    {filterValues.map((value) => (
                      <CommandItem
                        key={value}
                        className="group flex items-center gap-2"
                        onSelect={() => {
                          setFilterValues(filterValues.filter((item) => item !== value));
                          setOpen(false);
                        }}
                      >
                        <Checkbox checked />
                        <FilterIcon type={value} filterType={filterType} availableIllnesses={availableIllnesses} />
                        {value}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                  {nonSelectedValues.length > 0 ? <CommandSeparator /> : null}
                </>
              ) : null}

              <CommandGroup>
                {(multiSelect ? nonSelectedValues : options).map((option) => (
                  <CommandItem
                    key={option.name}
                    value={option.name}
                    className="group flex items-center gap-2"
                    onSelect={(currentValue) => {
                      setFilterValues(multiSelect ? [...filterValues, currentValue] : [currentValue]);
                      setOpen(false);
                    }}
                  >
                    {multiSelect ? (
                      <Checkbox checked={false} className="opacity-0 group-data-[selected=true]:opacity-100" />
                    ) : null}
                    {option.icon}
                    <span className="text-accent-foreground">{option.name}</span>
                    {!multiSelect ? (
                      <Check
                        className={cn(
                          "ml-auto size-4",
                          filterValues.includes(option.name) ? "opacity-100" : "opacity-0",
                        )}
                      />
                    ) : null}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </AnimateChangeInHeight>
      </PopoverContent>
    </Popover>
  );
};

export default function Filters({
  filters,
  setFilters,
  availableIllnesses,
}: {
  filters: Filter[];
  setFilters: Dispatch<SetStateAction<Filter[]>>;
  availableIllnesses: string[];
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {filters
        .filter((filter) => filter.value.length > 0)
        .map((filter) => (
          <div key={filter.id} className="flex items-center gap-1.5 text-xs">
            <div className="flex items-center gap-1.5 rounded-full bg-slate-950 px-3 py-1.5 text-white shadow-sm">
              <FilterIcon type={filter.type} />
              {filter.type}
            </div>
            <FilterOperatorDropdown
              filterType={filter.type}
              operator={filter.operator}
              filterValues={filter.value}
              setOperator={(operator) => {
                setFilters((previousFilters) =>
                  previousFilters.map((item) => (item.id === filter.id ? { ...item, operator } : item)),
                );
              }}
            />
            <FilterValueCombobox
              filterType={filter.type}
              filterValues={filter.value}
              availableIllnesses={availableIllnesses}
              multiSelect={filter.type === FilterType.ILLNESS}
              setFilterValues={(filterValues) => {
                setFilters((previousFilters) =>
                  previousFilters
                    .map((item) => {
                      if (item.id !== filter.id) {
                        return item;
                      }

                      const nextOperators = filterOperators({
                        filterType: item.type,
                        filterValues,
                      });

                      return {
                        ...item,
                        value: filterValues,
                        operator: nextOperators.includes(item.operator) ? item.operator : nextOperators[0],
                      };
                    })
                    .filter((item) => item.value.length > 0),
                );
              }}
            />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setFilters((previousFilters) => previousFilters.filter((item) => item.id !== filter.id));
              }}
              className="h-7 w-7 rounded-full bg-slate-950 text-white/65 shadow-sm transition hover:bg-slate-900 hover:text-white"
            >
              <X className="size-3" />
            </Button>
          </div>
        ))}
    </div>
  );
}
