export interface Transaction {
  transactionId: string;
  date: string;
  type: "Pemasukan" | "Pengeluaran";
  category: string;
  amount: number;
  description: string;
}

export interface GoogleScriptResponse {
  status: "success" | "fallback" | "success_local" | "error";
  message: string;
  data?: any;
}
