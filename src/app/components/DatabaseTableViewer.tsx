import { useEffect, useMemo, useState } from "react";
import { apiClient } from "../lib/apiClient";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "./ui/table";
import { Database, Search, ChevronLeft, ChevronRight } from "lucide-react";

interface DbTableItem {
  name: string;
  type: string;
  sql: string;
}

interface TableData {
  table: string;
  columns: string[];
  rows: Array<Record<string, any>>;
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
}

export function DatabaseTableViewer() {
  const [tables, setTables] = useState<DbTableItem[]>([]);
  const [selectedTable, setSelectedTable] = useState<string>("");
  const [tableData, setTableData] = useState<TableData | null>(null);
  const [loadingTables, setLoadingTables] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);

  const fetchTables = async () => {
    setLoadingTables(true);
    setError(null);

    try {
      const response = await apiClient.getTables();
      setTables(response.tables || []);
      if (!selectedTable && response.tables?.length) {
        setSelectedTable(response.tables[0].name);
      }
    } catch (err: any) {
      setError(err.message || "Tablolar yüklenemedi");
    } finally {
      setLoadingTables(false);
    }
  };

  const fetchTableData = async (tableName: string, pageNumber = 1, searchTerm = "") => {
    setLoadingData(true);
    setError(null);

    try {
      const result = await apiClient.getTableData(tableName, pageNumber, limit, searchTerm);
      setTableData(result);
    } catch (err: any) {
      setTableData(null);
      setError(err.message || "Tablo verisi alınamadı");
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    fetchTables();
  }, []);

  useEffect(() => {
    if (selectedTable) {
      setPage(1);
      fetchTableData(selectedTable, 1, search);
    }
  }, [selectedTable]);

  const columns = useMemo(() => tableData?.columns || [], [tableData]);
  const hasRows = tableData?.rows.length ?? 0;

  const handleSearch = () => {
    if (selectedTable) {
      setPage(1);
      fetchTableData(selectedTable, 1, search);
    }
  };

  const handlePageChange = (newPage: number) => {
    if (!selectedTable) return;
    setPage(newPage);
    fetchTableData(selectedTable, newPage, search);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
      <div className="rounded-2xl border border-gray-200 bg-slate-50 p-4 dark:border-gray-700 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100 mb-4">
          <Database className="h-4 w-4" />
          Tablolar
        </div>
        {loadingTables ? (
          <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">Yükleniyor...</div>
        ) : (
          <div className="space-y-2">
            {tables.map((table) => (
              <button
                key={table.name}
                onClick={() => setSelectedTable(table.name)}
                className={`w-full text-left rounded-xl border p-3 transition-colors ${
                  selectedTable === table.name
                    ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-950/50"
                    : "border-transparent bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-gray-600 dark:hover:bg-slate-700"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium">{table.name}</span>
                  <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                    {table.type}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400 line-clamp-2">
                  {table.sql}
                </p>
              </button>
            ))}
            {tables.length === 0 && !loadingTables && (
              <p className="text-sm text-slate-600 dark:text-slate-400">Hiç tablo bulunamadı.</p>
            )}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-slate-950">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {selectedTable ? `${selectedTable} tablosu` : "Tablo seçin"}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Seçili tablonun içeriklerini ve sütunlarını görüntüleyin.
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Input
              placeholder="Arama..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="max-w-xs"
            />
            <Button onClick={handleSearch} className="gap-2">
              <Search className="h-4 w-4" />
              Ara
            </Button>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-200">
            {error}
          </div>
        )}

        {loadingData ? (
          <div className="rounded-xl border border-dashed border-slate-300 p-12 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
            Veriler yükleniyor...
          </div>
        ) : (
          <>
            {tableData ? (
              <>
                <div className="overflow-x-auto w-full rounded-2xl border border-slate-200 bg-slate-50 shadow-sm dark:border-gray-700 dark:bg-slate-900" style={{ WebkitOverflowScrolling: 'touch' }}>
                  <Table className="min-w-[640px] w-full border-collapse text-sm">
                    <TableHeader>
                      <TableRow>
                        {columns.map((column) => (
                          <TableHead key={column} className="bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-200">
                            {column}
                          </TableHead>
                        ))}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {tableData.rows.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={columns.length} className="p-6 text-center text-sm text-slate-500 dark:text-slate-400">
                            Bu tabloda veri bulunmamaktadır.
                          </TableCell>
                        </TableRow>
                      ) : (
                        tableData.rows.map((row, rowIndex) => (
                          <TableRow key={rowIndex}>
                            {columns.map((column) => (
                              <TableCell key={`${rowIndex}-${column}`}>
                                {typeof row[column] === 'object' && row[column] !== null
                                  ? JSON.stringify(row[column])
                                  : String(row[column] ?? "-")}
                              </TableCell>
                            ))}
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>

                <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {hasRows} kayıt gösteriliyor. Toplam {tableData.pagination.total} kayıt.
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      onClick={() => handlePageChange(Math.max(1, page - 1))}
                      disabled={page <= 1}
                      className="gap-2"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Geri
                    </Button>
                    <span className="text-sm text-slate-600 dark:text-slate-300">
                      {page}. sayfa
                    </span>
                    <Button
                      onClick={() => handlePageChange(page + 1)}
                      disabled={page * limit >= tableData.pagination.total}
                      className="gap-2"
                    >
                      İleri
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
                Sol taraftan bir tablo seçin ve verilerini görüntüleyin.
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
