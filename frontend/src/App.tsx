import { Toaster } from "@/components/ui/sonner"
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Auth from "./pages/Auth";
import Dashboard from "./pages/DashBoard";
import ReceiptsListPage from "./pages/ReceiptsListPage";
import ReceiptFormPage from "./pages/ReceiptFormPage";
import DeliveryListPage from "./pages/DeliveryListPage";
import DeliveryFormPage from "./pages/DeliveryFormPage";
import StockPage from "./pages/stock";
import MoveHistoryPage from "./pages/MoveHistory";
import Warehouse from "./pages/WareHouse";
import Location from "./pages/Location";
const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="*" element={<NotFound />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/receipt" element={<ReceiptsListPage />} />
          <Route path="/receiptform" element={<ReceiptFormPage />} />
          <Route path="/delivery" element={<DeliveryListPage />} />
          <Route path="/deliveryform" element={<DeliveryFormPage />} />
          <Route path="/stock" element={<StockPage />} />
          <Route path="/movehistory" element={<MoveHistoryPage />} />
          <Route path="/warehouse" element={<Warehouse />} />
          <Route path="/location" element={<Location />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;