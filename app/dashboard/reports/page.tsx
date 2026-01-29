'use client';

import { useEffect, useState, useRef } from 'react';
import { 
  ArrowDownIcon, 
  ArrowUpIcon,
  DocumentArrowDownIcon,
  ShoppingCartIcon,
  CurrencyDollarIcon,
  UsersIcon,
  ChartBarIcon,
  CubeIcon,
  UserGroupIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  BeakerIcon,
  PencilSquareIcon,
  ArrowPathIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline';
import type { jsPDF as jsPDFType } from 'jspdf';

let jsPDF: any;
let html2canvas: any;

if (typeof window !== 'undefined') {
  import('jspdf').then(module => {
    jsPDF = module.default;
  });
  
  import('html2canvas').then(module => {
    html2canvas = module.default;
  });
}

// Type definitions
interface DateRange {
  start: string;
  end: string;
}

interface DrugSaleItem {
  id: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  profit: number;
  buyingPrice: number;
  discount?: number;
}

interface PharmacySale {
  id: number;
  customerName: string;
  customerPhone: string;
  saleDate: string;
  totalAmount: number;
  vatAmount: number;
  grandTotal: number;
  paidAmount: number;
  changeAmount: number | null;
  balanceDue: number;
  paymentMethod: string;
  profit: number;
  paymentStatus: 'PAID' | 'PENDING' | 'PARTIAL' | 'OVERDUE';
  prescriptionVerified: boolean;
  note: string;
  items: DrugSaleItem[];
}

interface Drug {
  id: number;
  drugName: string;
  genericName: string;
  category: string;
  costPrice: number;
  sellingPrice: number;
  stockQuantity: number;
  packageUnit: string;
  prescriptionRequired: boolean;
  manufacturer: string;
  supplier: string;
  expiryDate?: string;
  batchNumber?: string;
  reorderLevel: number;
  status: 'ACTIVE' | 'INACTIVE' | 'OUT_OF_STOCK' | 'LOW_STOCK' | 'EXPIRED';
}

interface PharmacyDebtor {
  id: number;
  customerName: string;
  customerPhone: string;
  totalDebt: number;
  paymentStatus: 'PENDING' | 'OVERDUE';
  lastSaleDate: string;
  sales: PharmacySale[];
  lastPaymentDate?: string;
  lastPaymentAmount?: number;
}

interface ExpenditureRecord {
  id: number;
  date: string;
  category: string;
  description: string;
  amount: number;
  paymentMethod?: string;
}

interface PurchaseItem {
  id: number;
  productName: string;
  price: number;
  quantity: number;
  total: number;
}

interface PurchaseRecord {
  id: number;
  supplierName: string;
  purchaseDate: string;
  totalAmount: number;
  amountPaid: number;
  balanceDue: number;
  status: 'PAID' | 'PENDING' | 'PARTIAL';
  items: PurchaseItem[];
}

interface CreditorRecord {
  id: number;
  supplierName: string;
  balance: number;
  dueDate: string;
  status: 'PAID' | 'PENDING' | 'OVERDUE';
  creditTerms: string;
  paymentAmount?: number;
}

interface ProfitLossRecord {
  id: number;
  period: string;
  revenue: number;
  costOfGoodsSold: number;
  grossProfit: number;
  operatingExpenses: number;
  netProfit: number;
  margin: number;
}

// API Response interfaces
interface PharmacySalesApiResponse {
  success: boolean;
  sales: PharmacySale[];
  currentPage: number;
  totalItems: number;
  totalPages: number;
  totalProfit: number;
}

interface DrugsApiResponse {
  success: boolean;
  content: Drug[];
  pageable: {
    pageNumber: number;
    pageSize: number;
    sort: {
      empty: boolean;
      unsorted: boolean;
      sorted: boolean;
    };
    offset: number;
    unpaged: boolean;
    paged: boolean;
  };
  last: boolean;
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  sort: {
    empty: boolean;
    unsorted: boolean;
    sorted: boolean;
  };
  first: boolean;
  numberOfElements: number;
  empty: boolean;
}

interface PharmacyDebtorsApiResponse {
  success: boolean;
  debtors: PharmacyDebtor[];
  totalDebtors: number;
  totalOutstanding: number;
  totalPages: number;
  currentPage: number;
}

interface ExpenditureApiResponse {
  success: boolean;
  content: ExpenditureRecord[];
  pageable: {
    pageNumber: number;
    pageSize: number;
    sort: {
      empty: boolean;
      unsorted: boolean;
      sorted: boolean;
    };
    offset: number;
    unpaged: boolean;
    paged: boolean;
  };
  last: boolean;
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  sort: {
    empty: boolean;
    unsorted: boolean;
    sorted: boolean;
  };
  first: boolean;
  numberOfElements: number;
  empty: boolean;
}

interface PurchaseApiResponse {
  success: boolean;
  content: PurchaseRecord[];
  pageable: {
    pageNumber: number;
    pageSize: number;
    sort: {
      empty: boolean;
      unsorted: boolean;
      sorted: boolean;
    };
    offset: number;
    unpaged: boolean;
    paged: boolean;
  };
  last: boolean;
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  sort: {
    empty: boolean;
    unsorted: boolean;
    sorted: boolean;
  };
  first: boolean;
  numberOfElements: number;
  empty: boolean;
}

interface CreditorApiResponse {
  success: boolean;
  content: CreditorRecord[];
  pageable: {
    pageNumber: number;
    pageSize: number;
    sort: {
      empty: boolean;
      unsorted: boolean;
      sorted: boolean;
  };
    offset: number;
    unpaged: boolean;
    paged: boolean;
  };
  last: boolean;
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  sort: {
    empty: boolean;
    unsorted: boolean;
    sorted: boolean;
  };
  first: boolean;
  numberOfElements: number;
  empty: boolean;
}

type ReportData = 
  | PharmacySale[]
  | Drug[]
  | PharmacyDebtor[]
  | ExpenditureRecord[]
  | PurchaseRecord[]
  | CreditorRecord[]
  | ProfitLossRecord[];

interface ReportTab {
  id: string;
  name: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  endpoint: string;
  apiType: 'pharmacy' | 'generic';
}

interface PaginationState {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

const API_BASE = 'http://localhost:8080/api';

const reportTabs: ReportTab[] = [
  { 
    id: 'sales', 
    name: 'Pharmacy Sales Report', 
    icon: CurrencyDollarIcon, 
    endpoint: `${API_BASE}/pharmacy/sales`,
    apiType: 'pharmacy'
  },
  { 
    id: 'drugs', 
    name: 'Drugs Inventory', 
    icon: BeakerIcon, 
    endpoint: `${API_BASE}/pharmacy/drugs`,
    apiType: 'pharmacy'
  },
  { 
    id: 'debtors', 
    name: 'Pharmacy Debtors', 
    icon: UserGroupIcon, 
    endpoint: `${API_BASE}/pharmacy/sales/debtors/paginated`,
    apiType: 'pharmacy'
  },
  { 
    id: 'expenditure', 
    name: 'Expenditure Report', 
    icon: ArrowDownIcon, 
    endpoint: `${API_BASE}/expenditures`,
    apiType: 'generic'
  },
  { 
    id: 'purchase', 
    name: 'Purchase Report', 
    icon: ShoppingCartIcon, 
    endpoint: `${API_BASE}/purchases/filter`,
    apiType: 'generic'
  },
  { 
    id: 'creditors', 
    name: 'Creditors Report', 
    icon: UserGroupIcon, 
    endpoint: `${API_BASE}/creditors`,
    apiType: 'generic'
  },
  { 
    id: 'profit', 
    name: 'Profit & Loss', 
    icon: ChartBarIcon, 
    endpoint: `${API_BASE}/pharmacy/sales`,
    apiType: 'pharmacy'
  },
];

export default function PharmacyReportsPage() {
  const reportRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<string>('sales');
  const [dateRange, setDateRange] = useState<DateRange>({
    start: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });
  const [reportData, setReportData] = useState<ReportData>([]);
  const [summary, setSummary] = useState<Record<string, string | number | boolean | undefined>>({});
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [pagination, setPagination] = useState<PaginationState>({
    currentPage: 0,
    pageSize: 20,
    totalItems: 0,
    totalPages: 0
  });

  // Helper function to build API URL with pagination and filters
  const buildApiUrl = (endpoint: string, params: Record<string, string>) => {
    const url = new URL(endpoint);
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        url.searchParams.append(key, value);
      }
    });
    return url.toString();
  };

  // Fetch pharmacy sales data
  const fetchPharmacySales = async (dateRange: DateRange, page: number, size: number): Promise<PharmacySalesApiResponse> => {
    try {
      const url = buildApiUrl(`${API_BASE}/pharmacy/sales/filter`, {
        start: dateRange.start,
        end: dateRange.end,
        page: page.toString(),
        size: size.toString(),
        sort: 'saleDate,desc'
      });
      
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch pharmacy sales');
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching pharmacy sales:', error);
      throw error;
    }
  };

  // Fetch drugs inventory
  const fetchDrugs = async (page: number, size: number): Promise<DrugsApiResponse> => {
    try {
      const url = buildApiUrl(`${API_BASE}/pharmacy/drugs`, {
        page: page.toString(),
        size: size.toString(),
        sortBy: 'drugName',
        sortDirection: 'ASC'
      });
      
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch drugs');
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching drugs:', error);
      throw error;
    }
  };

  // Fetch pharmacy debtors
  const fetchPharmacyDebtors = async (dateRange: DateRange, page: number, size: number): Promise<PharmacyDebtorsApiResponse> => {
    try {
      const url = buildApiUrl(`${API_BASE}/pharmacy/sales/debtors/paginated`, {
        page: page.toString(),
        size: size.toString(),
        ...(dateRange.start && { startDate: dateRange.start }),
        ...(dateRange.end && { endDate: dateRange.end })
      });
      
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch pharmacy debtors');
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching pharmacy debtors:', error);
      throw error;
    }
  };

  // Fetch expenditure data
  const fetchExpenditure = async (dateRange: DateRange, page: number, size: number): Promise<ExpenditureApiResponse> => {
    try {
      const url = buildApiUrl(`${API_BASE}/expenditures`, {
        page: page.toString(),
        size: size.toString(),
        startDate: dateRange.start,
        endDate: dateRange.end
      });
      
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch expenditure');
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching expenditure:', error);
      throw error;
    }
  };

  // Fetch purchase data
  const fetchPurchases = async (dateRange: DateRange, page: number, size: number): Promise<PurchaseApiResponse> => {
    try {
      const url = buildApiUrl(`${API_BASE}/purchases/filter`, {
        page: page.toString(),
        size: size.toString(),
        startDate: dateRange.start,
        endDate: dateRange.end
      });
      
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch purchases');
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching purchases:', error);
      throw error;
    }
  };

  // Fetch creditors data
  const fetchCreditors = async (dateRange: DateRange, page: number, size: number): Promise<CreditorApiResponse> => {
    try {
      const url = buildApiUrl(`${API_BASE}/creditors`, {
        page: page.toString(),
        size: size.toString(),
        startDate: dateRange.start,
        endDate: dateRange.end
      });
      
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch creditors');
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching creditors:', error);
      throw error;
    }
  };

  // Main fetch function
  const fetchReportData = async (reportType: string, dateRange: DateRange, page: number = 0) => {
    setIsLoading(true);
    setError('');
    setReportData([]);
    setSummary({});
    
    try {
      const tab = reportTabs.find(t => t.id === reportType);
      if (!tab) throw new Error('Report type not found');

      switch (reportType) {
        case 'sales': {
          const result = await fetchPharmacySales(dateRange, page, pagination.pageSize);
          if (result.success) {
            setReportData(result.sales || []);
            setSummary({
              totalSales: result.sales?.length || 0,
              totalRevenue: (result.sales || []).reduce((sum, sale) => sum + sale.grandTotal, 0),
              totalProfit: result.totalProfit || 0,
              averageSale: (result.sales || []).length > 0 
                ? (result.sales || []).reduce((sum, sale) => sum + sale.grandTotal, 0) / (result.sales || []).length
                : 0,
              prescriptionSales: (result.sales || []).filter(s => s.prescriptionVerified).length
            });
            setPagination(prev => ({
              ...prev,
              currentPage: result.currentPage || 0,
              totalPages: result.totalPages || 0,
              totalItems: result.totalItems || 0
            }));
          }
          break;
        }
        
        case 'drugs': {
          const result = await fetchDrugs(page, pagination.pageSize);
          setReportData(result.content || []);
          setSummary({
            totalDrugs: result.totalElements || 0,
            totalStockValue: (result.content || []).reduce((sum, drug) => sum + (drug.costPrice * drug.stockQuantity), 0),
            totalSellingValue: (result.content || []).reduce((sum, drug) => sum + (drug.sellingPrice * drug.stockQuantity), 0),
            lowStockDrugs: (result.content || []).filter(drug => drug.stockQuantity <= drug.reorderLevel && drug.stockQuantity > 0).length,
            outOfStockDrugs: (result.content || []).filter(drug => drug.stockQuantity === 0).length,
            expiredDrugs: (result.content || []).filter(drug => drug.status === 'EXPIRED').length
          });
          setPagination(prev => ({
            ...prev,
            currentPage: result.number || 0,
            totalPages: result.totalPages || 0,
            totalItems: result.totalElements || 0
          }));
          break;
        }
        
        case 'debtors': {
          const result = await fetchPharmacyDebtors(dateRange, page, pagination.pageSize);
          if (result.success) {
            setReportData(result.debtors || []);
            setSummary({
              totalDebtors: result.totalDebtors || 0,
              totalOutstanding: result.totalOutstanding || 0,
              averageDebt: result.totalDebtors > 0 ? result.totalOutstanding / result.totalDebtors : 0,
              overdueDebtors: (result.debtors || []).filter(d => d.paymentStatus === 'OVERDUE').length
            });
            setPagination(prev => ({
              ...prev,
              currentPage: result.currentPage || 0,
              totalPages: result.totalPages || 0,
              totalItems: result.totalDebtors || 0
            }));
          }
          break;
        }
        
        case 'expenditure': {
          const result = await fetchExpenditure(dateRange, page, pagination.pageSize);
          setReportData(result.content || []);
          setSummary({
            totalExpenditure: (result.content || []).reduce((sum, exp) => sum + exp.amount, 0),
            totalItems: result.totalElements || 0,
            averageExpense: (result.content || []).length > 0 
              ? (result.content || []).reduce((sum, exp) => sum + exp.amount, 0) / (result.content || []).length 
              : 0
          });
          setPagination(prev => ({
            ...prev,
            currentPage: result.number || 0,
            totalPages: result.totalPages || 0,
            totalItems: result.totalElements || 0
          }));
          break;
        }
        
        case 'purchase': {
          const result = await fetchPurchases(dateRange, page, pagination.pageSize);
          setReportData(result.content || []);
          setSummary({
            totalPurchases: (result.content || []).reduce((sum, purchase) => sum + purchase.totalAmount, 0),
            totalPaid: (result.content || []).reduce((sum, purchase) => sum + purchase.amountPaid, 0),
            totalBalance: (result.content || []).reduce((sum, purchase) => sum + purchase.balanceDue, 0)
          });
          setPagination(prev => ({
            ...prev,
            currentPage: result.number || 0,
            totalPages: result.totalPages || 0,
            totalItems: result.totalElements || 0
          }));
          break;
        }
        
        case 'creditors': {
          const result = await fetchCreditors(dateRange, page, pagination.pageSize);
          setReportData(result.content || []);
          setSummary({
            totalCreditors: result.totalElements || 0,
            totalBalance: (result.content || []).reduce((sum, creditor) => sum + creditor.balance, 0),
            overdueCreditors: (result.content || []).filter(creditor => 
              new Date(creditor.dueDate) < new Date() && creditor.status !== 'PAID'
            ).length
          });
          setPagination(prev => ({
            ...prev,
            currentPage: result.number || 0,
            totalPages: result.totalPages || 0,
            totalItems: result.totalElements || 0
          }));
          break;
        }
        
        case 'profit': {
          try {
            const [salesResult, expenditureResult, purchaseResult] = await Promise.all([
              fetchPharmacySales(dateRange, 0, 1000),
              fetchExpenditure(dateRange, 0, 1000),
              fetchPurchases(dateRange, 0, 1000)
            ]);

            const revenue = (salesResult.sales || []).reduce((sum, sale) => sum + sale.grandTotal, 0);
            const costOfGoodsSold = (purchaseResult.content || []).reduce((sum, purchase) => sum + purchase.totalAmount, 0);
            const operatingExpenses = (expenditureResult.content || []).reduce((sum, expense) => sum + expense.amount, 0);
            const grossProfit = revenue - costOfGoodsSold;
            const netProfit = grossProfit - operatingExpenses;
            const margin = revenue > 0 ? (netProfit / revenue) * 100 : 0;

            const profitLossData: ProfitLossRecord[] = [{
              id: 1,
              period: `${dateRange.start} to ${dateRange.end}`,
              revenue,
              costOfGoodsSold,
              grossProfit,
              operatingExpenses,
              netProfit,
              margin
            }];

            setReportData(profitLossData);
            setSummary({
              totalRevenue: revenue,
              totalCostOfGoods: costOfGoodsSold,
              totalOperatingExpenses: operatingExpenses,
              grossProfit,
              netProfit,
              profitMargin: margin
            });
            setPagination(prev => ({
              ...prev,
              currentPage: 0,
              totalPages: 1,
              totalItems: 1
            }));
          } catch (error) {
            throw new Error('Failed to calculate profit and loss data');
          }
          break;
        }
        
        default:
          throw new Error('Unknown report type');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Error fetching report data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Pagination handlers
  const handlePageChange = (newPage: number) => {
    if (newPage >= 0 && newPage < pagination.totalPages) {
      fetchReportData(activeTab, dateRange, newPage);
    }
  };

  const handlePageSizeChange = (newSize: number) => {
    setPagination(prev => ({
      ...prev,
      pageSize: newSize,
      currentPage: 0
    }));
    fetchReportData(activeTab, dateRange, 0);
  };

  // Format date for display
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-KE');
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
      minimumFractionDigits: 2
    }).format(amount);
  };

  // Apply filter
  const applyFilter = () => {
    fetchReportData(activeTab, dateRange, 0);
  };

  // Load data when tab changes or component mounts
  useEffect(() => {
    fetchReportData(activeTab, dateRange, 0);
  }, [activeTab]);

  // PDF Export Functions
  const exportToPDF = async () => {
    if (!reportRef.current || isGeneratingPDF) return;

    setIsGeneratingPDF(true);
    try {
      const doc = new jsPDF('landscape', 'mm', 'a4');
      const reportTitle = reportTabs.find(tab => tab.id === activeTab)?.name || 'Pharmacy Report';
      const currentDate = new Date().toLocaleDateString('en-KE', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
      const dateRangeText = dateRange.start && dateRange.end 
        ? `Period: ${new Date(dateRange.start).toLocaleDateString()} - ${new Date(dateRange.end).toLocaleDateString()}`
        : '';

      // Add report title and header
      doc.setFontSize(18);
      doc.setTextColor(40);
      doc.text(reportTitle, 14, 20);
      
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(`Generated on: ${currentDate}`, 14, 28);
      doc.text(dateRangeText, 14, 33);

      // Capture the report content
      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });

      const imgData = canvas.toDataURL('image/png');
      const imgWidth = 280;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      // Add content image
      doc.addImage(imgData, 'PNG', 10, 40, imgWidth, imgHeight);

      // Add page number
      const pageCount = doc.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.width - 30, doc.internal.pageSize.height - 10);
      }

      // Save the PDF
      doc.save(`${reportTitle.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}.pdf`);
      
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF. Please try again.');
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const exportToPDFDetailed = async () => {
    setIsGeneratingPDF(true);
    
    try {
      const doc = new jsPDF('portrait', 'mm', 'a4');
      const reportTitle = reportTabs.find(tab => tab.id === activeTab)?.name || 'Pharmacy Report';
      const currentDate = new Date().toLocaleDateString('en-KE');
      const dateRangeText = dateRange.start && dateRange.end 
        ? `${new Date(dateRange.start).toLocaleDateString()} to ${new Date(dateRange.end).toLocaleDateString()}`
        : 'All Time';

      // Add header
      doc.setFontSize(20);
      doc.setTextColor(40, 53, 147);
      doc.text('PHARMACY REPORT', 105, 20, { align: 'center' });
      
      doc.setFontSize(12);
      doc.setTextColor(100);
      doc.text(reportTitle, 105, 28, { align: 'center' });
      
      doc.setFontSize(10);
      doc.text(`Generated on: ${currentDate} | ${dateRangeText}`, 105, 34, { align: 'center' });

      // Add summary section
      let yPosition = 45;
      
      if (Object.keys(summary).length > 0) {
        doc.setFontSize(14);
        doc.setTextColor(40);
        doc.text('SUMMARY', 14, yPosition);
        yPosition += 8;
        
        doc.setDrawColor(200);
        doc.line(14, yPosition, 196, yPosition);
        yPosition += 5;

        doc.setFontSize(10);
        const summaryEntries = Object.entries(summary);
        const half = Math.ceil(summaryEntries.length / 2);
        
        for (let i = 0; i < half; i++) {
          const [key1, value1] = summaryEntries[i] || [];
          const [key2, value2] = summaryEntries[i + half] || [];
          
          if (key1) {
            const label1 = key1.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()).trim();
            const formattedValue1 = formatValueForPDF(key1, value1);
            doc.setTextColor(80);
            doc.text(label1, 14, yPosition);
            doc.setTextColor(40);
            doc.text(formattedValue1, 80, yPosition);
          }
          
          if (key2) {
            const label2 = key2.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()).trim();
            const formattedValue2 = formatValueForPDF(key2, value2);
            doc.setTextColor(80);
            doc.text(label2, 110, yPosition);
            doc.setTextColor(40);
            doc.text(formattedValue2, 170, yPosition);
          }
          
          yPosition += 7;
        }
        
        yPosition += 10;
      }

      // Add report data
      doc.setFontSize(14);
      doc.setTextColor(40);
      doc.text('REPORT DATA', 14, yPosition);
      yPosition += 8;
      
      doc.setDrawColor(200);
      doc.line(14, yPosition, 196, yPosition);
      yPosition += 5;

      // Add table based on active tab
      switch (activeTab) {
        case 'sales':
          addSalesTable(doc, reportData as PharmacySale[], yPosition);
          break;
        case 'drugs':
          addDrugsTable(doc, reportData as Drug[], yPosition);
          break;
        case 'debtors':
          addDebtorsTable(doc, reportData as PharmacyDebtor[], yPosition);
          break;
        case 'expenditure':
          addExpenditureTable(doc, reportData as ExpenditureRecord[], yPosition);
          break;
        case 'purchase':
          addPurchaseTable(doc, reportData as PurchaseRecord[], yPosition);
          break;
        case 'creditors':
          addCreditorsTable(doc, reportData as CreditorRecord[], yPosition);
          break;
        case 'profit':
          addProfitLossTable(doc, reportData as ProfitLossRecord[], yPosition);
          break;
      }

      // Add footer
      const pageCount = doc.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(`Confidential - Pharmacy Management System`, 14, 287);
        doc.text(`Page ${i} of ${pageCount}`, 196, 287, { align: 'right' });
      }

      doc.save(`${reportTitle.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}.pdf`);
      
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF. Please try again.');
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const formatValueForPDF = (key: string, value: any): string => {
    if (typeof value === 'number') {
      if (key.toLowerCase().includes('revenue') || 
          key.toLowerCase().includes('profit') || 
          key.toLowerCase().includes('expenditure') || 
          key.toLowerCase().includes('amount') || 
          key.toLowerCase().includes('value') || 
          key.toLowerCase().includes('cost') ||
          key.toLowerCase().includes('debt') ||
          key.toLowerCase().includes('balance')) {
        return formatCurrency(value);
      } else if (key.toLowerCase().includes('margin') || key.toLowerCase().includes('average')) {
        return `${value.toFixed(1)}%`;
      } else {
        return value.toLocaleString();
      }
    }
    return String(value);
  };

  const drawTableHeader = (doc: jsPDFType, headers: string[], columnWidths: number[], startY: number) => {
    let x = 14;
    doc.setFillColor(240, 240, 240);
    doc.setDrawColor(200);
    doc.setLineWidth(0.2);
    
    doc.rect(x, startY, columnWidths.reduce((a, b) => a + b, 0), 8, 'F');
    
    doc.setFontSize(9);
    doc.setTextColor(80);
    doc.setFont('helvetica', 'bold');
    
    headers.forEach((header, index) => {
      doc.text(header, x + 2, startY + 5);
      x += columnWidths[index];
    });
    
    doc.setDrawColor(150);
    x = 14;
    doc.rect(x, startY, columnWidths.reduce((a, b) => a + b, 0), 8);
  };

  const drawTableRow = (doc: jsPDFType, row: string[], columnWidths: number[], startY: number) => {
    let x = 14;
    doc.setFontSize(8);
    doc.setTextColor(60);
    doc.setFont('helvetica', 'normal');
    
    row.forEach((cell, index) => {
      doc.text(cell, x + 2, startY + 4);
      x += columnWidths[index];
    });
    
    doc.setDrawColor(220);
    doc.line(14, startY + 6, 14 + columnWidths.reduce((a, b) => a + b, 0), startY + 6);
  };

  const addSalesTable = (doc: jsPDFType, data: PharmacySale[], startY: number) => {
    const headers = ['Date', 'Customer', 'Phone', 'Total', 'Paid', 'Balance', 'Profit', 'Status', 'Prescription'];
    const columnWidths = [25, 40, 30, 25, 25, 25, 25, 20, 25];
    
    drawTableHeader(doc, headers, columnWidths, startY);
    
    let y = startY + 10;
    data.forEach((sale) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
        drawTableHeader(doc, headers, columnWidths, y);
        y += 10;
      }
      
      const row = [
        formatDate(sale.saleDate),
        sale.customerName?.substring(0, 15) || 'Walk-in',
        sale.customerPhone || 'N/A',
        formatCurrency(sale.grandTotal),
        formatCurrency(sale.paidAmount),
        formatCurrency(sale.balanceDue),
        formatCurrency(sale.profit),
        sale.paymentStatus,
        sale.prescriptionVerified ? 'Verified' : 'Not Required'
      ];
      
      drawTableRow(doc, row, columnWidths, y);
      y += 7;
    });
  };

  const addDrugsTable = (doc: jsPDFType, data: Drug[], startY: number) => {
    const headers = ['Drug Name', 'Category', 'Stock', 'Cost', 'Selling', 'Margin', 'Status'];
    const columnWidths = [50, 40, 20, 25, 25, 25, 30];
    
    drawTableHeader(doc, headers, columnWidths, startY);
    
    let y = startY + 10;
    data.forEach((drug) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
        drawTableHeader(doc, headers, columnWidths, y);
        y += 10;
      }
      
      const margin = ((drug.sellingPrice - drug.costPrice) / drug.costPrice) * 100;
      const row = [
        drug.drugName.substring(0, 30),
        drug.category,
        drug.stockQuantity.toString(),
        formatCurrency(drug.costPrice),
        formatCurrency(drug.sellingPrice),
        `${margin.toFixed(1)}%`,
        drug.status?.replace('_', ' ') || 'UNKNOWN'
      ];
      
      drawTableRow(doc, row, columnWidths, y);
      y += 7;
    });
  };

  const addDebtorsTable = (doc: any, data: PharmacyDebtor[], startY: number) => {
    const headers = ['Customer', 'Phone', 'Total Debt', 'Last Sale', 'Status', 'Sales Count'];
    const columnWidths = [50, 30, 30, 30, 25, 20];
    
    drawTableHeader(doc, headers, columnWidths, startY);
    
    let y = startY + 10;
    data.forEach((debtor) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
        drawTableHeader(doc, headers, columnWidths, y);
        y += 10;
      }
      
      const row = [
        debtor.customerName.substring(0, 30),
        debtor.customerPhone || 'N/A',
        formatCurrency(debtor.totalDebt),
        formatDate(debtor.lastSaleDate),
        debtor.paymentStatus,
        (debtor.sales?.length || 0).toString()
      ];
      
      drawTableRow(doc, row, columnWidths, y);
      y += 7;
    });
  };

  const addExpenditureTable = (doc: jsPDFType, data: ExpenditureRecord[], startY: number) => {
    const headers = ['Date', 'Category', 'Description', 'Amount', 'Method'];
    const columnWidths = [25, 30, 70, 30, 30];
    
    drawTableHeader(doc, headers, columnWidths, startY);
    
    let y = startY + 10;
    data.forEach((expense) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
        drawTableHeader(doc, headers, columnWidths, y);
        y += 10;
      }
      
      const row = [
        formatDate(expense.date),
        expense.category,
        expense.description.substring(0, 50),
        formatCurrency(expense.amount),
        expense.paymentMethod || 'Cash'
      ];
      
      drawTableRow(doc, row, columnWidths, y);
      y += 7;
    });
  };

  const addPurchaseTable = (doc: jsPDFType, data: PurchaseRecord[], startY: number) => {
    const headers = ['Date', 'Supplier', 'Total', 'Paid', 'Balance', 'Status'];
    const columnWidths = [25, 60, 30, 25, 25, 20];
    
    drawTableHeader(doc, headers, columnWidths, startY);
    
    let y = startY + 10;
    data.forEach((purchase) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
        drawTableHeader(doc, headers, columnWidths, y);
        y += 10;
      }
      
      const row = [
        formatDate(purchase.purchaseDate),
        purchase.supplierName.substring(0, 40),
        formatCurrency(purchase.totalAmount),
        formatCurrency(purchase.amountPaid),
        formatCurrency(purchase.balanceDue),
        purchase.status
      ];
      
      drawTableRow(doc, row, columnWidths, y);
      y += 7;
    });
  };

  const addCreditorsTable = (doc: jsPDFType, data: CreditorRecord[], startY: number) => {
    const headers = ['Supplier', 'Balance', 'Due Date', 'Terms', 'Status'];
    const columnWidths = [60, 30, 30, 40, 25];
    
    drawTableHeader(doc, headers, columnWidths, startY);
    
    let y = startY + 10;
    data.forEach((creditor) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
        drawTableHeader(doc, headers, columnWidths, y);
        y += 10;
      }
      
      const row = [
        creditor.supplierName.substring(0, 40),
        formatCurrency(creditor.balance),
        formatDate(creditor.dueDate),
        creditor.creditTerms,
        creditor.status
      ];
      
      drawTableRow(doc, row, columnWidths, y);
      y += 7;
    });
  };

  const addProfitLossTable = (doc: any, data: ProfitLossRecord[], startY: number) => {
    if (data.length === 0) return;
    
    const profitData = data[0];
    let y = startY;
    
    const summaryItems = [
      { label: 'Revenue', value: profitData.revenue },
      { label: 'Cost of Goods Sold', value: profitData.costOfGoodsSold },
      { label: 'Gross Profit', value: profitData.grossProfit },
      { label: 'Operating Expenses', value: profitData.operatingExpenses },
      { label: 'Net Profit/Loss', value: profitData.netProfit },
      { label: 'Profit Margin', value: profitData.margin }
    ];
    
    doc.setFontSize(12);
    summaryItems.forEach((item) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      
      doc.setTextColor(80);
      doc.text(item.label, 14, y);
      doc.setTextColor(40);
      
      if (item.label === 'Net Profit/Loss') {
        doc.setTextColor(profitData.netProfit >= 0 ? 0 : 255, 0, 0);
        doc.setFont('helvetica', 'bold');
      }
      
      const valueText = item.label === 'Profit Margin' 
        ? `${item.value.toFixed(1)}%`
        : formatCurrency(item.value);
      
      doc.text(valueText, 100, y);
      
      if (item.label === 'Net Profit/Loss') {
        doc.setTextColor(40);
        doc.setFont('helvetica', 'normal');
      }
      
      y += 8;
    });
  };

  // Render different tables based on active tab
  const renderTable = () => {
    if (isLoading) {
      return (
        <div className="flex justify-center items-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-red-800">{error}</p>
        </div>
      );
    }

    if (!reportData || (Array.isArray(reportData) && reportData.length === 0)) {
      return (
        <div className="text-center py-8">
          <p className="text-gray-500">No data available for the selected period</p>
        </div>
      );
    }

    switch (activeTab) {
      case 'sales':
        const salesData = reportData as PharmacySale[];
        return (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Paid</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Balance</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Profit</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Prescription</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {salesData.map((sale) => (
                  <tr key={sale.id} className="hover:bg-gray-50">
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(sale.saleDate)}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                      {sale.customerName || 'Walk-in Customer'}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                      {sale.customerPhone || 'N/A'}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900 font-semibold">
                      {formatCurrency(sale.grandTotal)}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-green-600">
                      {formatCurrency(sale.paidAmount)}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-red-600">
                      {formatCurrency(sale.balanceDue)}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-blue-600">
                      {formatCurrency(sale.profit)}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        sale.paymentStatus === 'PAID' 
                          ? 'bg-green-100 text-green-800'
                          : sale.paymentStatus === 'PARTIAL'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {sale.paymentStatus}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        sale.prescriptionVerified
                          ? 'bg-purple-100 text-purple-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {sale.prescriptionVerified ? 'Verified' : 'Not Required'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      case 'drugs':
        const drugsData = reportData as Drug[];
        return (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Drug Name</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Generic Name</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cost Price</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Selling Price</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Margin</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reorder Level</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {drugsData.map((drug) => {
                  const margin = ((drug.sellingPrice - drug.costPrice) / drug.costPrice) * 100;
                  const stockValue = drug.costPrice * drug.stockQuantity;
                  
                  return (
                    <tr key={drug.id} className="hover:bg-gray-50">
                      <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {drug.drugName}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                        {drug.genericName}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                          {drug.category}
                        </span>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          drug.stockQuantity === 0
                            ? 'bg-red-100 text-red-800'
                            : drug.stockQuantity <= drug.reorderLevel
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-green-100 text-green-800'
                        }`}>
                          {drug.stockQuantity}
                        </span>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatCurrency(drug.costPrice)}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-green-600">
                        {formatCurrency(drug.sellingPrice)}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          margin > 50
                            ? 'bg-green-100 text-green-800'
                            : margin > 20
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {margin.toFixed(1)}%
                        </span>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                        {drug.reorderLevel}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          drug.status === 'ACTIVE'
                            ? 'bg-green-100 text-green-800'
                            : drug.status === 'LOW_STOCK'
                            ? 'bg-yellow-100 text-yellow-800'
                            : drug.status === 'OUT_OF_STOCK'
                            ? 'bg-red-100 text-red-800'
                            : drug.status === 'EXPIRED'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {drug.status?.replace('_', ' ')|| 'UNKNOWN'}
                        </span>
                        
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        );

      case 'debtors':
        const debtorsData = reportData as PharmacyDebtor[];
        return (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Debt</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Sale</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pending Sales</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Payment</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Days Since</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {debtorsData.map((debtor) => {
                  const lastSaleDate = new Date(debtor.lastSaleDate);
                  const today = new Date();
                  const daysSince = Math.floor((today.getTime() - lastSaleDate.getTime()) / (1000 * 60 * 60 * 24));
                  
                  return (
                    <tr key={debtor.id} className="hover:bg-gray-50">
                      <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {debtor.customerName}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                        {debtor.customerPhone || 'N/A'}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm font-semibold text-red-600">
                        {formatCurrency(debtor.totalDebt)}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(debtor.lastSaleDate)}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          debtor.paymentStatus === 'OVERDUE'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {debtor.paymentStatus}
                        </span>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                          {debtor.sales?.length || 0}
                        </span>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                        {debtor.lastPaymentAmount ? (
                          <div>
                            <div className="text-green-600">{formatCurrency(debtor.lastPaymentAmount)}</div>
                            {debtor.lastPaymentDate && (
                              <div className="text-xs text-gray-500">{formatDate(debtor.lastPaymentDate)}</div>
                            )}
                          </div>
                        ) : (
                          <span className="text-gray-400">No payment</span>
                        )}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          daysSince > 30
                            ? 'bg-red-100 text-red-800'
                            : daysSince > 15
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-green-100 text-green-800'
                        }`}>
                          {daysSince} days
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        );

      case 'expenditure':
        const expenditureData = reportData as ExpenditureRecord[];
        return (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment Method</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {expenditureData.map((expense) => (
                  <tr key={expense.id} className="hover:bg-gray-50">
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(expense.date)}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                        {expense.category}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-900">
                      {expense.description}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-semibold text-red-600">
                      {formatCurrency(expense.amount)}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                      {expense.paymentMethod || 'Cash'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      case 'purchase':
        const purchaseData = reportData as PurchaseRecord[];
        return (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Supplier</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Amount</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount Paid</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Balance Due</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {purchaseData.map((purchase) => (
                  <tr key={purchase.id} className="hover:bg-gray-50">
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(purchase.purchaseDate)}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {purchase.supplierName}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                      {formatCurrency(purchase.totalAmount)}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-green-600">
                      {formatCurrency(purchase.amountPaid)}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-red-600">
                      {formatCurrency(purchase.balanceDue)}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        purchase.status === 'PAID'
                          ? 'bg-green-100 text-green-800'
                          : purchase.status === 'PARTIAL'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {purchase.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      case 'creditors':
        const creditorsData = reportData as CreditorRecord[];
        return (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Supplier</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Balance</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Due Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Credit Terms</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment Made</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {creditorsData.map((creditor) => {
                  const dueDate = new Date(creditor.dueDate);
                  const today = new Date();
                  const daysRemaining = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                  
                  return (
                    <tr key={creditor.id} className="hover:bg-gray-50">
                      <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {creditor.supplierName}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm font-semibold text-red-600">
                        {formatCurrency(creditor.balance)}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(creditor.dueDate)}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                          {creditor.creditTerms}
                        </span>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          creditor.status === 'PAID'
                            ? 'bg-green-100 text-green-800'
                            : creditor.status === 'OVERDUE'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {creditor.status}
                        </span>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-green-600">
                        {creditor.paymentAmount ? formatCurrency(creditor.paymentAmount) : '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        );

      case 'profit':
        const profitData = reportData as ProfitLossRecord[];
        if (profitData.length === 0) return null;
        
        const data = profitData[0];
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                <h3 className="text-sm font-medium text-gray-500">Total Revenue</h3>
                <p className="text-2xl font-bold text-green-600 mt-2">{formatCurrency(data.revenue)}</p>
              </div>
              <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                <h3 className="text-sm font-medium text-gray-500">Gross Profit</h3>
                <p className="text-2xl font-bold text-blue-600 mt-2">{formatCurrency(data.grossProfit)}</p>
              </div>
              <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                <h3 className="text-sm font-medium text-gray-500">Net Profit</h3>
                <p className={`text-2xl font-bold mt-2 ${data.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatCurrency(data.netProfit)}
                </p>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Profit & Loss Statement</h3>
                <p className="text-sm text-gray-500">{data.period}</p>
              </div>
              
              <div className="p-6">
                <div className="space-y-3">
                  <div className="flex justify-between items-center py-3 border-b">
                    <span className="font-medium text-gray-700">Revenue</span>
                    <span className="font-semibold text-green-600">{formatCurrency(data.revenue)}</span>
                  </div>
                  
                  <div className="flex justify-between items-center py-3 border-b">
                    <span className="text-gray-600">Cost of Goods Sold</span>
                    <span className="text-red-600">{formatCurrency(data.costOfGoodsSold)}</span>
                  </div>
                  
                  <div className="flex justify-between items-center py-3 border-b border-gray-300 bg-gray-50 px-3 -mx-3">
                    <span className="font-medium text-gray-700">Gross Profit</span>
                    <span className="font-semibold text-blue-600">{formatCurrency(data.grossProfit)}</span>
                  </div>
                  
                  <div className="flex justify-between items-center py-3 border-b">
                    <span className="text-gray-600">Operating Expenses</span>
                    <span className="text-red-600">{formatCurrency(data.operatingExpenses)}</span>
                  </div>
                  
                  <div className="flex justify-between items-center py-4 border-t border-gray-300 bg-gray-50 px-3 -mx-3 mt-2">
                    <span className="font-bold text-gray-900">Net Profit/Loss</span>
                    <span className={`font-bold text-xl ${data.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatCurrency(data.netProfit)}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center py-3">
                    <span className="text-gray-600">Profit Margin</span>
                    <span className={`font-semibold ${data.margin >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {data.margin?.toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  // Render pagination controls
  const renderPagination = () => {
    if (pagination.totalPages <= 1) return null;

    return (
      <div className="flex items-center justify-between border-t border-gray-200 bg-white px-4 py-3 sm:px-6">
        <div className="flex flex-1 justify-between sm:hidden">
          <button
            onClick={() => handlePageChange(pagination.currentPage - 1)}
            disabled={pagination.currentPage === 0}
            className={`relative inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium ${
              pagination.currentPage === 0 
                ? 'text-gray-300 cursor-not-allowed' 
                : 'text-gray-700 hover:bg-gray-50'
            }`}
          >
            Previous
          </button>
          <button
            onClick={() => handlePageChange(pagination.currentPage + 1)}
            disabled={pagination.currentPage >= pagination.totalPages - 1}
            className={`relative ml-3 inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium ${
              pagination.currentPage >= pagination.totalPages - 1
                ? 'text-gray-300 cursor-not-allowed' 
                : 'text-gray-700 hover:bg-gray-50'
            }`}
          >
            Next
          </button>
        </div>
        <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-gray-700">
              Showing <span className="font-medium">{pagination.currentPage * pagination.pageSize + 1}</span> to{' '}
              <span className="font-medium">
                {Math.min((pagination.currentPage + 1) * pagination.pageSize, pagination.totalItems)}
              </span>{' '}
              of <span className="font-medium">{pagination.totalItems}</span> results
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <div className="flex items-center">
              <span className="text-sm text-gray-700 mr-2">Items per page:</span>
              <select
                value={pagination.pageSize}
                onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                className="border border-gray-300 rounded-md px-2 py-1 text-sm"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
            <nav className="isolate inline-flex -space-x-px rounded-md shadow-sm" aria-label="Pagination">
              <button
                onClick={() => handlePageChange(pagination.currentPage - 1)}
                disabled={pagination.currentPage === 0}
                className={`relative inline-flex items-center rounded-l-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 ${
                  pagination.currentPage === 0 
                    ? 'cursor-not-allowed bg-gray-50' 
                    : 'hover:bg-gray-50 focus:z-20 focus:outline-offset-0'
                }`}
              >
                <span className="sr-only">Previous</span>
                <ChevronLeftIcon className="h-5 w-5" aria-hidden="true" />
              </button>
              
              {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                let pageNum;
                if (pagination.totalPages <= 5) {
                  pageNum = i;
                } else if (pagination.currentPage < 2) {
                  pageNum = i;
                } else if (pagination.currentPage > pagination.totalPages - 3) {
                  pageNum = pagination.totalPages - 5 + i;
                } else {
                  pageNum = pagination.currentPage - 2 + i;
                }

                return (
                  <button
                    key={pageNum}
                    onClick={() => handlePageChange(pageNum)}
                    className={`relative inline-flex items-center px-4 py-2 text-sm font-semibold ${
                      pageNum === pagination.currentPage
                        ? 'z-10 bg-blue-600 text-white focus:z-20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600'
                        : 'text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0'
                    }`}
                  >
                    {pageNum + 1}
                  </button>
                );
              })}
              
              <button
                onClick={() => handlePageChange(pagination.currentPage + 1)}
                disabled={pagination.currentPage >= pagination.totalPages - 1}
                className={`relative inline-flex items-center rounded-r-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 ${
                  pagination.currentPage >= pagination.totalPages - 1
                    ? 'cursor-not-allowed bg-gray-50' 
                    : 'hover:bg-gray-50 focus:z-20 focus:outline-offset-0'
                }`}
              >
                <span className="sr-only">Next</span>
                <ChevronRightIcon className="h-5 w-5" aria-hidden="true" />
              </button>
            </nav>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-2 py-2">
     

      {/* Date Filter */}
      <div className="bg-white rounded-lg ">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <div className="flex items-center space-x-2 flex-1">
            <input 
              type="date" 
              value={dateRange.start} 
              onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
              className=" px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 w-full"
            />
            <span className="text-gray-500">to</span>
            <input 
              type="date" 
              value={dateRange.end} 
              onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 w-full"
            />
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={applyFilter}
              disabled={isLoading}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
            >
              {isLoading ? (
                <ArrowPathIcon className="h-4 w-4 animate-spin" />
              ) : (
                <DocumentArrowDownIcon className="h-4 w-4" />
              )}
              {isLoading ? 'Loading...' : 'Apply Filter'}
            </button>
            <button
              onClick={() => {
                setDateRange({
                  start: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
                  end: new Date().toISOString().split('T')[0]
                });
              }}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Report Tabs */}
      <div className="border-b border-gray-200 mb-2">
        <nav className="-mb-px flex space-x-8 overflow-x-auto">
          {reportTabs.map((tab) => {
            const IconComponent = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <IconComponent className="h-5 w-5" />
                <span>{tab.name}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Report Content */}
      <div className="bg-white shadow rounded-lg overflow-hidden" ref={reportRef}>
        <div className="px-4 py-5 sm:p-6">
          <div className="flex  items-center mb-2">
            <h2 className="text-lg px-16 font-medium text-gray-800">
              {reportTabs.find(tab => tab.id === activeTab)?.name}
            </h2>
            
            <div className="flex gap-2">
           
              
              <button 
                onClick={exportToPDFDetailed}
                disabled={isLoading || isGeneratingPDF || (Array.isArray(reportData) && reportData.length === 0)}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
                title="Export detailed report with formatting"
              >
                {isGeneratingPDF ? (
                  <ArrowPathIcon className="h-4 w-4 animate-spin" />
                ) : (
                  <DocumentTextIcon className="h-4 w-4" />
                )}
                <span>Detailed PDF</span>
              </button>
            </div>
          </div>

          {/* Summary Cards */}
          {Object.keys(summary).length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {Object.entries(summary).map(([key, value]) => (
                <div key={key} className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <h3 className="text-sm font-medium text-gray-500 capitalize">
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </h3>
                  <p className="text-lg font-semibold text-gray-900 mt-1">
                    {typeof value === 'number' ? (
                      key.toLowerCase().includes('revenue') || 
                      key.toLowerCase().includes('profit') || 
                      key.toLowerCase().includes('expenditure') || 
                      key.toLowerCase().includes('amount') || 
                      key.toLowerCase().includes('value') || 
                      key.toLowerCase().includes('cost') ||
                      key.toLowerCase().includes('debt') ||
                      key.toLowerCase().includes('balance')
                        ? formatCurrency(value)
                        : key.toLowerCase().includes('margin') || key.toLowerCase().includes('average')
                        ? `${value.toFixed(1)}%`
                        : value.toLocaleString()
                    ) : String(value)}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Report Table */}
          <div className="overflow-hidden">
            {renderTable()}
          </div>
          
          {/* Pagination Controls */}
          {renderPagination()}
        </div>
      </div>
    </div>
  );
}