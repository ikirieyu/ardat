import { cn } from "@/lib/utils";

interface TableProps {
  children: React.ReactNode;
  className?: string;
}

function Table({ children, className }: TableProps) {
  return (
    <div className={cn("overflow-x-auto rounded-xl border border-border", className)}>
      <table className="w-full text-sm">{children}</table>
    </div>
  );
}

function TableHeader({ children, className }: { children: React.ReactNode; className?: string }) {
  return <thead className={cn("bg-muted", className)}>{children}</thead>;
}

function TableBody({ children, className }: { children: React.ReactNode; className?: string }) {
  return <tbody className={cn("divide-y divide-border/50", className)}>{children}</tbody>;
}

function TableFooter({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <tfoot className={cn("bg-muted border-t border-border", className)}>
      {children}
    </tfoot>
  );
}

function TableRow({
  children,
  className,
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <tr
      className={cn(
        "border-b border-border/50 last:border-b-0",
        onClick && "hover:bg-muted/50 cursor-pointer transition-colors",
        className
      )}
      onClick={onClick}
    >
      {children}
    </tr>
  );
}

function TableHeaderCell({
  children,
  className,
  align = "left",
}: {
  children: React.ReactNode;
  className?: string;
  align?: "left" | "center" | "right";
}) {
  return (
    <th
      className={cn(
        "px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider",
        align === "left" && "text-left",
        align === "center" && "text-center",
        align === "right" && "text-right",
        className
      )}
    >
      {children}
    </th>
  );
}

function TableCell({
  children,
  className,
  align = "left",
}: {
  children: React.ReactNode;
  className?: string;
  align?: "left" | "center" | "right";
}) {
  return (
    <td
      className={cn(
        "px-4 py-3 text-foreground/80",
        align === "left" && "text-left",
        align === "center" && "text-center",
        align === "right" && "text-right",
        className
      )}
    >
      {children}
    </td>
  );
}

function TableEmpty({
  colSpan,
  children = "No data available",
  className,
}: {
  colSpan: number;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <tr>
      <td
        className={cn("px-4 py-12 text-center text-muted-foreground", className)}
        colSpan={colSpan}
      >
        {children}
      </td>
    </tr>
  );
}

Table.Header = TableHeader;
Table.Body = TableBody;
Table.Footer = TableFooter;
Table.Row = TableRow;
Table.HeaderCell = TableHeaderCell;
Table.Cell = TableCell;
Table.Empty = TableEmpty;

export { Table, TableHeader, TableBody, TableFooter, TableRow, TableHeaderCell, TableCell, TableEmpty };
