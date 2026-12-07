import type { ReactNode } from "react";

export const Table = ({ headers, children }: { headers: string[]; children: ReactNode }) => (
  <div className="table">
    <table>
      <thead><tr>{headers.map((header) => <th key={header} scope="col">{header}</th>)}</tr></thead>
      <tbody>{children}</tbody>
    </table>
  </div>
);
