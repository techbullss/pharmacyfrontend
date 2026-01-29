'use client';

import { useEffect, useState } from 'react';
import { PhoneIcon, CurrencyDollarIcon, CalendarIcon, MagnifyingGlassIcon, ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';

const API = 'http://localhost:8080/api/pharmacy/sales';

interface PharmacySale {
  id: number;
  saleDate: string;
  grandTotal: number;
  paidAmount: number;
  balanceDue: number;
  paymentStatus: 'PAID' | 'PENDING' | 'PARTIAL' | 'OVERDUE';
  customerName: string;
  customerPhone: string;
}

interface PharmacyDebtor {
  id: number;
  customerName: string;
  customerPhone: string;
  totalDebt: number;
  paymentStatus: 'PENDING' | 'OVERDUE';
  lastSaleDate: string;
  sales: PharmacySale[];
}

interface ApiResponse {
  success: boolean;
  debtors: PharmacyDebtor[];
  totalDebtors: number;
  totalOutstanding: number;
  totalPages: number;
  currentPage: number;
}

export default function PharmacyDebtorsPage() {
  const [debtors, setDebtors] = useState<PharmacyDebtor[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedDebtor, setSelectedDebtor] = useState<PharmacyDebtor | null>(null);
  const [paymentModal, setPaymentModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [selectedSaleId, setSelectedSaleId] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalOutstanding, setTotalOutstanding] = useState(0);
  const [totalDebtors, setTotalDebtors] = useState(0);

  useEffect(() => {
    fetchDebtors();
  }, [currentPage, search, statusFilter]);

  const fetchDebtors = async () => {
    setLoading(true);
    try {
      const url = new URL(`${API}/debtors/paginated`);
      url.searchParams.append('page', currentPage.toString());
      url.searchParams.append('size', '12'); // Show 12 debtors per page
      if (search) url.searchParams.append('search', search);
      if (statusFilter !== 'all') url.searchParams.append('status', statusFilter);
      
      const res = await fetch(url.toString());
      const data: ApiResponse = await res.json();
      
      if (data.success) {
        setDebtors(data.debtors || []);
        setTotalOutstanding(data.totalOutstanding || 0);
        setTotalPages(data.totalPages || 1);
        setTotalDebtors(data.totalDebtors || 0);
      } else {
        console.error('Failed to fetch debtors');
        setDebtors([]);
        setTotalOutstanding(0);
        setTotalPages(1);
        setTotalDebtors(0);
      }
    } catch (error) {
      console.error('Error fetching debtors:', error);
      setDebtors([]);
      setTotalOutstanding(0);
      setTotalPages(1);
      setTotalDebtors(0);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setCurrentPage(0); // Reset to first page when searching
    fetchDebtors();
  };

  const handlePayment = async () => {
    if (!selectedSaleId || !paymentAmount || parseFloat(paymentAmount) <= 0) {
      alert('Please enter a valid payment amount');
      return;
    }

    try {
      const res = await fetch(`${API}/payment/${selectedSaleId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentAmount: parseFloat(paymentAmount) }),
      });
      
      const data = await res.json();
      
      if (data.success) {
        alert('Payment recorded successfully!');
        fetchDebtors();
        setPaymentModal(false);
        setPaymentAmount('');
        setSelectedSaleId(null);
        setSelectedDebtor(null);
      } else {
        alert('Payment failed: ' + data.message);
      }
    } catch (error) {
      alert('Error processing payment');
    }
  };

  const DebtorCard = ({ debtor }: { debtor: PharmacyDebtor }) => (
    <div className="bg-white rounded-lg shadow p-4 mb-4 border-l-4 border-orange-500 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="font-semibold text-lg text-gray-900">{debtor.customerName}</h3>
          <div className="flex items-center text-gray-600 text-sm mt-1">
            <PhoneIcon className="h-4 w-4 mr-1" />
            {debtor.customerPhone || 'No phone'}
          </div>
        </div>
        <div className="text-right">
          <span className={`px-2 py-1 rounded text-xs font-medium ${
            debtor.paymentStatus === 'OVERDUE' 
              ? 'bg-red-100 text-red-800' 
              : 'bg-yellow-100 text-yellow-800'
          }`}>
            {debtor.paymentStatus}
          </span>
          <div className="mt-1">
            <span className="text-xl font-bold text-red-600">
              KSh {debtor.totalDebt.toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </div>
      
      <div className="mt-3 text-sm text-gray-500">
        <div className="flex items-center">
          <CalendarIcon className="h-4 w-4 mr-1" />
          Last sale: {new Date(debtor.lastSaleDate).toLocaleDateString()}
        </div>
        <div className="mt-1">
          {debtor.sales?.length || 0} pending sale{(debtor.sales?.length || 0) !== 1 ? 's' : ''}
        </div>
      </div>
      
      <div className="mt-4">
        <button
          onClick={() => {
            setSelectedDebtor(debtor);
            setPaymentModal(true);
          }}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded text-sm font-medium hover:bg-blue-700 flex items-center justify-center transition-colors"
        >
          <CurrencyDollarIcon className="h-4 w-4 mr-2" />
          Record Payment
        </button>
      </div>
    </div>
  );

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const renderPagination = () => {
    if (totalPages <= 1) return null;

    const pageNumbers = [];
    const maxVisiblePages = 5;
    
    let startPage = Math.max(0, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages - 1, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(0, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pageNumbers.push(i);
    }

    return (
      <div className="flex flex-col md:flex-row items-center justify-between px-4 py-3 bg-white border-t sm:px-6">
        <div className="flex-1 flex justify-between md:hidden">
          <button
            onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
            disabled={currentPage === 0}
            className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <div className="text-sm text-gray-700 mx-4">
            Page <span className="font-medium">{currentPage + 1}</span> of <span className="font-medium">{totalPages}</span>
          </div>
          <button
            onClick={() => setCurrentPage(p => Math.min(totalPages - 1, p + 1))}
            disabled={currentPage === totalPages - 1}
            className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
        <div className="hidden md:flex-1 md:flex md:items-center md:justify-between">
          <div>
            <p className="text-sm text-gray-700">
              Showing <span className="font-medium">{debtors.length}</span> of <span className="font-medium">{totalDebtors}</span> debtors
            </p>
          </div>
          <div>
            <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
              <button
                onClick={() => setCurrentPage(0)}
                disabled={currentPage === 0}
                className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="sr-only">First</span>
                <ChevronLeftIcon className="h-5 w-5" aria-hidden="true" />
                <ChevronLeftIcon className="h-5 w-5 -ml-2" aria-hidden="true" />
              </button>
              <button
                onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
                disabled={currentPage === 0}
                className="relative inline-flex items-center px-2 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="sr-only">Previous</span>
                <ChevronLeftIcon className="h-5 w-5" aria-hidden="true" />
              </button>
              
              {pageNumbers.map(page => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                    currentPage === page
                      ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                      : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  {page + 1}
                </button>
              ))}
              
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages - 1, p + 1))}
                disabled={currentPage === totalPages - 1}
                className="relative inline-flex items-center px-2 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="sr-only">Next</span>
                <ChevronRightIcon className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                onClick={() => setCurrentPage(totalPages - 1)}
                disabled={currentPage === totalPages - 1}
                className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="sr-only">Last</span>
                <ChevronRightIcon className="h-5 w-5" aria-hidden="true" />
                <ChevronRightIcon className="h-5 w-5 -ml-2" aria-hidden="true" />
              </button>
            </nav>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Pharmacy Debtors Management</h1>
        <p className="mt-2 text-gray-600">Manage pending and partial payments from customers</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow">
          <h3 className="text-lg font-semibold text-gray-700">Total Outstanding</h3>
          <p className="mt-2 text-3xl font-bold text-red-600">
            KSh {totalOutstanding.toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
          <p className="mt-1 text-sm text-gray-500">Across all debtors</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow">
          <h3 className="text-lg font-semibold text-gray-700">Active Debtors</h3>
          <p className="mt-2 text-3xl font-bold text-orange-600">
            {totalDebtors}
          </p>
          <p className="mt-1 text-sm text-gray-500">Customers with pending payments</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow">
          <h3 className="text-lg font-semibold text-gray-700">Overdue Accounts</h3>
          <p className="mt-2 text-3xl font-bold text-red-600">
            {debtors.filter(d => d.paymentStatus === 'OVERDUE').length}
          </p>
          <p className="mt-1 text-sm text-gray-500">30+ days overdue</p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow p-6 mb-6 hover:shadow-md transition-shadow">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <div className="relative flex-1">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name or phone..."
              className="pl-10 pr-4 py-2 border rounded-lg w-full focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyPress={handleKeyPress}
            />
          </div>
          
          <select
            className="border rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="PENDING">Pending</option>
            <option value="OVERDUE">Overdue</option>
          </select>
          
          <div className="flex gap-2">
            <button
              onClick={handleSearch}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Search
            </button>
            <button
              onClick={() => {
                setSearch('');
                setStatusFilter('all');
                setCurrentPage(0);
              }}
              className="border border-gray-300 text-gray-700 px-6 py-2 rounded-lg font-medium hover:bg-gray-50 transition-colors"
            >
              Clear
            </button>
          </div>
        </div>
        <div className="mt-4 text-sm text-gray-500">
          <p>Showing page {currentPage + 1} of {totalPages} ({totalDebtors} total debtors)</p>
        </div>
      </div>

      {/* Debtors List */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading debtors...</p>
          </div>
        ) : debtors.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-gray-500">No debtors found</p>
            {(search || statusFilter !== 'all') && (
              <button
                onClick={() => {
                  setSearch('');
                  setStatusFilter('all');
                  setCurrentPage(0);
                }}
                className="mt-2 text-blue-600 hover:text-blue-800"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {debtors.map((debtor) => (
                  <DebtorCard key={debtor.id} debtor={debtor} />
                ))}
              </div>
            </div>
            
            {/* Pagination */}
            {renderPagination()}
          </>
        )}
      </div>

      {/* Payment Modal */}
      {paymentModal && selectedDebtor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full shadow-xl">
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{selectedDebtor.customerName}</h2>
                  <p className="text-gray-600">{selectedDebtor.customerPhone}</p>
                </div>
                <button
                  onClick={() => {
                    setPaymentModal(false);
                    setSelectedDebtor(null);
                    setPaymentAmount('');
                    setSelectedSaleId(null);
                  }}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  ✕
                </button>
              </div>
              
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Sale
                </label>
                <select
                  className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={selectedSaleId || ''}
                  onChange={(e) => {
                    const saleId = parseInt(e.target.value);
                    setSelectedSaleId(saleId);
                    
                    // Find the selected sale to set max payment amount
                    const selectedSale = selectedDebtor.sales?.find(s => s.id === saleId);
                    if (selectedSale) {
                      setPaymentAmount(selectedSale.balanceDue.toString());
                    }
                  }}
                >
                  <option value="">Select a sale...</option>
                  {selectedDebtor.sales
                    ?.filter(sale => sale.balanceDue > 0)
                    .map((sale) => (
                      <option key={sale.id} value={sale.id}>
                        Sale #{sale.id} - Balance: KSh {sale.balanceDue.toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} 
                        ({sale.paymentStatus})
                      </option>
                    ))}
                </select>
              </div>
              
              {selectedSaleId && selectedDebtor.sales && (
                <>
                  <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-600">Balance Due:</span>
                      <span className="font-bold text-red-600">
                        KSh {selectedDebtor.sales.find(s => s.id === selectedSaleId)?.balanceDue.toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Date:</span>
                      <span>
                        {new Date(selectedDebtor.sales.find(s => s.id === selectedSaleId)?.saleDate || '').toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Payment Amount (KSh)
                    </label>
                    <input
                      type="number"
                      className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter amount"
                      value={paymentAmount}
                      onChange={(e) => setPaymentAmount(e.target.value)}
                      min="0"
                      max={selectedDebtor.sales.find(s => s.id === selectedSaleId)?.balanceDue}
                      step="0.01"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Max: KSh {selectedDebtor.sales.find(s => s.id === selectedSaleId)?.balanceDue.toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                  </div>
                  
                  <div className="flex gap-4">
                    <button
                      onClick={() => setPaymentAmount(selectedDebtor.sales.find(s => s.id === selectedSaleId)?.balanceDue.toString() || '')}
                      className="flex-1 border border-blue-600 text-blue-600 py-2 rounded-lg hover:bg-blue-50 transition-colors"
                    >
                      Pay Full Amount
                    </button>
                    <button
                      onClick={handlePayment}
                      className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      disabled={!paymentAmount || parseFloat(paymentAmount) <= 0}
                    >
                      Record Payment
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}