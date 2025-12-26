"use client";
import { useState, useEffect } from "react";

// Rental transaction types
interface RentalPayment {
  id: number;
  amount: number;
  paymentType: string;
  referenceNumber?: string;
  notes?: string;
  createdAt: string;
  isDeposit: boolean;
}

interface RentalTransaction {
  balanceDue?: number;
  id?: number;
  rentalItem: RentalItem;
  customerName: string;
  customerPhone: string;
  customerIdNumber?: string;
  rentalStartDate: string;
  expectedReturnDate: string;
  rentalEndDate?: string;
  quantityRented: number;
  totalAmount: number;
  depositPaid: number;
  status: string;
  createdAt?: string;
  returnedAt?: string;
  notes?: string;
}

interface RentalItem {
  id: number;
  name: string;
  dailyRate: number;
  depositAmount: number;
  availableQuantity: number;
  category?: string;
  description?: string;
}

// API service functions
const rentalTransactionApi = {
  getRentalTransactions: async (): Promise<RentalTransaction[]> => {
    const response = await fetch('http://localhost:8080/api/rental-transactions');
    if (!response.ok) throw new Error('Failed to fetch rental transactions');
    return response.json();
  },

  createRentalTransaction: async (transaction: Omit<RentalTransaction, 'id'>): Promise<RentalTransaction> => {
    const response = await fetch('http://localhost:8080/api/rental-transactions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(transaction),
    });
    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || 'Failed to create rental transaction');
    }
    return response.json();
  },

  returnRentalItem: async (id: number, returnData: {
    returnCondition: string;
    damageCharges: number;
    notes: string;
  }): Promise<RentalTransaction> => {
    const response = await fetch(`http://localhost:8080/api/rental-transactions/${id}/return`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(returnData),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to return rental item');
    }
    return response.json();
  },

  getRentalItems: async (): Promise<RentalItem[]> => {
    const response = await fetch('http://localhost:8080/api/rental-items');
    if (!response.ok) throw new Error('Failed to fetch rental items');
    return response.json();
  },

  processPayment: async (id: number, payment: {
    amount: number;
    paymentType: string;
    referenceNumber?: string;
    notes?: string;
    isDeposit: boolean;
  }): Promise<RentalPayment> => {
    const response = await fetch(`http://localhost:8080/api/rental-transactions/${id}/payments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payment),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to process payment');
    }
    return response.json();
  },

  getRentalPayments: async (id: number): Promise<RentalPayment[]> => {
    const response = await fetch(`http://localhost:8080/api/rental-transactions/${id}/payments`);
    if (!response.ok) throw new Error('Failed to fetch payments');
    return response.json();
  },

  updateRentalStatus: async (id: number, status: string): Promise<RentalTransaction> => {
    const response = await fetch(`http://localhost:8080/api/rental-transactions/${id}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status }),
    });
    if (!response.ok) throw new Error('Failed to update status');
    return response.json();
  },

  getBalanceDue: async (id: number): Promise<number> => {
    const response = await fetch(`http://localhost:8080/api/rental-transactions/${id}/balance`);
    if (!response.ok) throw new Error('Failed to get balance');
    const data = await response.json();
    return data.balanceDue || 0;
  },

  // Add delete rental transaction function
  deleteRentalTransaction: async (id: number): Promise<void> => {
    const response = await fetch(`http://localhost:8080/api/rental-transactions/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to delete rental transaction');
    }
  },

  // Add cancel rental function
  cancelRental: async (id: number, reason?: string): Promise<RentalTransaction> => {
    const url = reason ? 
      `http://localhost:8080/api/rental-transactions/${id}/cancel?reason=${encodeURIComponent(reason)}` :
      `http://localhost:8080/api/rental-transactions/${id}/cancel`;
    
    const response = await fetch(url, {
      method: 'PUT',
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to cancel rental');
    }
    return response.json();
  },
};

// Rental Modal Component
function RentItemModal({ 
  onClose, 
  onSave 
}: { 
  onClose: () => void; 
  onSave: () => void; 
}) {
  const [rentalItems, setRentalItems] = useState<RentalItem[]>([]);
  const [selectedItem, setSelectedItem] = useState<RentalItem | null>(null);
  const [formData, setFormData] = useState({
    customerName: '',
    customerPhone: '',
    customerIdNumber: '',
    rentalStartDate: new Date().toISOString().split('T')[0],
    expectedReturnDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
    quantityRented: 1,
    depositPaid: 0,
    notes: ''
  });

  useEffect(() => {
    loadRentalItems();
  }, []);

  useEffect(() => {
    if (selectedItem && formData.quantityRented > 0) {
      const days = Math.ceil((new Date(formData.expectedReturnDate).getTime() - 
                            new Date(formData.rentalStartDate).getTime()) / (1000 * 3600 * 24));
      const totalAmount = selectedItem.dailyRate * days * formData.quantityRented;
      setFormData(prev => ({ ...prev, depositPaid: selectedItem.depositAmount * formData.quantityRented }));
    }
  }, [selectedItem, formData.quantityRented, formData.rentalStartDate, formData.expectedReturnDate]);

  const loadRentalItems = async () => {
    try {
      const items = await rentalTransactionApi.getRentalItems();
      setRentalItems(items.filter(item => item.availableQuantity > 0));
    } catch (error) {
      console.error('Error loading rental items:', error);
      window.showToast("Failed to load rental items","error");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) {
      alert('Please select a rental item');
      return;
    }

    try {
      const transaction: Omit<RentalTransaction, 'id'> = {
        rentalItem: selectedItem,
        customerName: formData.customerName,
        customerPhone: formData.customerPhone,
        customerIdNumber: formData.customerIdNumber,
        rentalStartDate: formData.rentalStartDate,
        expectedReturnDate: formData.expectedReturnDate,
        quantityRented: formData.quantityRented,
        totalAmount: selectedItem.dailyRate *
            Math.ceil((new Date(formData.expectedReturnDate).getTime() -
                new Date(formData.rentalStartDate).getTime()) / (1000 * 3600 * 24)) *
            formData.quantityRented,
        depositPaid: formData.depositPaid,
        status: 'PENDING',
        notes: formData.notes,
        balanceDue: undefined
      };

      await rentalTransactionApi.createRentalTransaction(transaction);
      window.showToast("Rental transaction created successfully!", "success");
      onSave();
      onClose();
    } catch (error) {
      console.error('Error creating rental transaction:', error);
      window.showToast("Failed to create rental transaction", "error");
    }
  };

  const daysDifference = selectedItem ? Math.ceil(
    (new Date(formData.expectedReturnDate).getTime() - 
     new Date(formData.rentalStartDate).getTime()) / (1000 * 3600 * 24)
  ) : 0;

  const totalAmount = selectedItem ? selectedItem.dailyRate * daysDifference * formData.quantityRented : 0;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-800">Rent Item</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            ✕
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Select Item to Rent*</label>
            <select
              value={selectedItem?.id || ''}
              onChange={(e) => setSelectedItem(rentalItems.find(item => item.id === parseInt(e.target.value)) || null)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="">Select Item</option>
              {rentalItems.map(item => (
                <option key={item.id} value={item.id}>
                  {item.name} - KES {item.dailyRate}/day (Available: {item.availableQuantity})
                </option>
              ))}
            </select>
          </div>

<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1">Customer Name*</label>
    <input
      type="text"
      value={formData.customerName}
      onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
      required
    />
  </div>
  
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1">Customer Phone*</label>
    <input
      type="tel"
      value={formData.customerPhone}
      onChange={(e) => {
        let value = e.target.value.replace(/\D/g, '');
        
        // Auto-add leading 0 if missing and user types first digit
        if (value.length > 0 && !value.startsWith('0')) {
          value = '0' + value;
        }
        
        // Limit to 10 digits
        if (value.length <= 10) {
          setFormData({ ...formData, customerPhone: value });
        }
      }}
      onBlur={() => {
        // Add validation message on blur
        if (formData.customerPhone && formData.customerPhone.length !== 10) {
          // Optional: show error toast
          window.showToast('Phone must be exactly 10 digits starting with 0', 'error');
        }
      }}
      className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
        formData.customerPhone && formData.customerPhone.length !== 10 
          ? 'border-yellow-400 bg-yellow-50' 
          : 'border-gray-300'
      }`}
      required
      placeholder="07XXXXXXXX"
    />
    <div className="flex justify-between mt-1">
      <span className="text-xs text-gray-500">Format: 07XXXXXXXX</span>
      <span className="text-xs text-gray-500">
        {formData.customerPhone ? `${formData.customerPhone.length}/10` : '0/10'}
      </span>
    </div>
  </div>
</div>

<div>
  <label className="block text-sm font-medium text-gray-700 mb-1">ID Number</label>
  <input
    type="text"
    inputMode="numeric"
    pattern="\d{7,9}"
    value={formData.customerIdNumber}
    onChange={(e) => {
      const value = e.target.value.replace(/\D/g, '');
      if (value.length <= 9) {
        setFormData({ ...formData, customerIdNumber: value });
      }
    }}
    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
    placeholder="7-9 digits only"
  />
  <div className="flex justify-between text-xs text-gray-500 mt-1">
    <span>Must be 7-9 digits</span>
    <span>{formData.customerIdNumber.length}/9</span>
  </div>
</div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date*</label>
              <input
                type="date"
                value={formData.rentalStartDate}
                onChange={(e) => setFormData({ ...formData, rentalStartDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Expected Return Date*</label>
              <input
                type="date"
                value={formData.expectedReturnDate}
                onChange={(e) => setFormData({ ...formData, expectedReturnDate: e.target.value })}
                min={formData.rentalStartDate}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Quantity*</label>
              <input
                type="number"
                value={formData.quantityRented}
                onChange={(e) => setFormData({ ...formData, quantityRented: parseInt(e.target.value) || 1 })}
                min="1"
                max={selectedItem?.availableQuantity || 1}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          </div>

          {selectedItem && (
            <div className="bg-gray-50 p-4 rounded-md">
              <h3 className="font-medium text-gray-700 mb-2">Rental Summary</h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>Daily Rate:</div>
                <div className="text-right">KES {selectedItem.dailyRate.toFixed(2)}</div>
                
                <div>Rental Period:</div>
                <div className="text-right">{daysDifference} day(s)</div>
                
                <div>Quantity:</div>
                <div className="text-right">{formData.quantityRented}</div>
                
                <div className="font-medium">Subtotal:</div>
                <div className="text-right font-medium">KES {totalAmount.toFixed(2)}</div>
                
                <div>Deposit:</div>
                <div className="text-right">KES {(selectedItem.depositAmount * formData.quantityRented).toFixed(2)}</div>
                
                <div className="font-medium text-green-600">Total Amount:</div>
                <div className="text-right font-medium text-green-600">KES {totalAmount.toFixed(2)}</div>
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Create Rental
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// View Rental Details Modal Component
function ViewRentalDetailsModal({ 
  rental, 
  onClose 
}: { 
  rental: RentalTransaction; 
  onClose: () => void; 
}) {
  const [payments, setPayments] = useState<RentalPayment[]>([]);
  const [loadingPayments, setLoadingPayments] = useState(false);

  useEffect(() => {
    if (rental.id) {
      loadPayments(rental.id);
    }
  }, [rental.id]);

  const loadPayments = async (rentalId: number) => {
    try {
      setLoadingPayments(true);
      const paymentData = await rentalTransactionApi.getRentalPayments(rentalId);
      setPayments(paymentData);
    } catch (error) {
      console.error('Error loading payments:', error);
    } finally {
      setLoadingPayments(false);
    }
  };

  const calculateRentalDays = () => {
    const start = new Date(rental.rentalStartDate);
    const expectedReturn = new Date(rental.expectedReturnDate);
    const diffTime = Math.abs(expectedReturn.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const calculateActualRentalDays = () => {
    if (!rental.returnedAt) return null;
    const start = new Date(rental.rentalStartDate);
    const returned = new Date(rental.returnedAt);
    const diffTime = Math.abs(returned.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const calculateLateDays = () => {
    const expectedReturn = new Date(rental.expectedReturnDate);
    const today = new Date();
    const returnedDate = rental.returnedAt ? new Date(rental.returnedAt) : today;
    
    if (returnedDate > expectedReturn) {
      const diffTime = Math.abs(returnedDate.getTime() - expectedReturn.getTime());
      return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }
    return 0;
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (amount: number) => {
    return `KES ${amount.toFixed(2)}`;
  };

  const rentalDays = calculateRentalDays();
  const actualRentalDays = calculateActualRentalDays();
  const lateDays = calculateLateDays();
  const totalPayments = payments.reduce((sum, payment) => sum + payment.amount, 0);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] flex flex-col">
        {/* Fixed Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200 flex-shrink-0">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">Rental Details</h2>
            <p className="text-sm text-gray-600">Transaction ID: #{rental.id}</p>
          </div>
          <button 
            onClick={onClose} 
            className="text-gray-500 hover:text-gray-700 text-2xl w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100"
            aria-label="Close"
          >
            ✕
          </button>
        </div>
        
        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-6">
            {/* Status Badge */}
            <div className="flex justify-between items-start">
              <div className="flex items-center space-x-4">
                <span className={`px-3 py-1 text-sm font-medium rounded-full ${
                  rental.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                  rental.status === 'PAID' ? 'bg-blue-100 text-blue-800' :
                  rental.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                  rental.status === 'OVERDUE' ? 'bg-red-100 text-red-800' :
                  rental.status === 'CANCELLED' ? 'bg-gray-100 text-gray-800' :
                  rental.status === 'COMPLETED_PENDING_RETURN' ? 'bg-orange-100 text-orange-800' :
                  'bg-purple-100 text-purple-800'
                }`}>
                  {rental.status.replace('_', ' ')}
                </span>
                <span className="text-sm text-gray-600">
                  Created: {formatDate(rental.createdAt)}
                </span>
              </div>
            </div>

            {/* Main Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Customer Information */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-medium text-gray-900 mb-3 text-sm">Customer Information</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Name:</span>
                    <span className="text-sm font-medium">{rental.customerName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Phone:</span>
                    <span className="text-sm font-medium">{rental.customerPhone}</span>
                  </div>
                  {rental.customerIdNumber && (
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">ID Number:</span>
                      <span className="text-sm font-medium">{rental.customerIdNumber}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Rental Item Information */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-medium text-gray-900 mb-3 text-sm">Rental Item Details</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Item:</span>
                    <span className="text-sm font-medium">{rental.rentalItem.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Daily Rate:</span>
                    <span className="text-sm font-medium">{formatCurrency(rental.rentalItem.dailyRate)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Quantity:</span>
                    <span className="text-sm font-medium">{rental.quantityRented}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Deposit per Item:</span>
                    <span className="text-sm font-medium">{formatCurrency(rental.rentalItem.depositAmount)}</span>
                  </div>
                </div>
              </div>

              {/* Rental Period */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-medium text-gray-900 mb-3 text-sm">Rental Period</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Start Date:</span>
                    <span className="text-sm font-medium">{formatDate(rental.rentalStartDate)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Expected Return:</span>
                    <span className="text-sm font-medium">{formatDate(rental.expectedReturnDate)}</span>
                  </div>
                  {rental.returnedAt && (
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Actual Return:</span>
                      <span className="text-sm font-medium text-green-600">{formatDate(rental.returnedAt)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Rental Period:</span>
                    <span className="text-sm font-medium">{rentalDays} day(s)</span>
                  </div>
                  {actualRentalDays && (
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Actual Days:</span>
                      <span className="text-sm font-medium">{actualRentalDays} day(s)</span>
                    </div>
                  )}
                  {lateDays > 0 && (
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Late Days:</span>
                      <span className="text-sm font-medium text-red-600">{lateDays} day(s)</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Financial Summary */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-medium text-gray-900 mb-3 text-sm">Financial Summary</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Total Amount:</span>
                    <span className="text-sm font-medium">{formatCurrency(rental.totalAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Deposit Paid:</span>
                    <span className="text-sm font-medium">{formatCurrency(rental.depositPaid)}</span>
                  </div>
                  {rental.balanceDue !== undefined && (
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Balance Due:</span>
                      <span className={`text-sm font-medium ${rental.balanceDue > 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {formatCurrency(rental.balanceDue)}
                      </span>
                    </div>
                  )}
                  <div className="border-t pt-2 mt-2">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium text-gray-900">Total Payments:</span>
                      <span className="text-sm font-medium text-green-600">{formatCurrency(totalPayments)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Payments History */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-medium text-gray-900 text-sm">Payment History</h3>
                <span className="text-xs text-gray-600">
                  {loadingPayments ? 'Loading...' : `${payments.length} payment(s)`}
                </span>
              </div>
              
              {loadingPayments ? (
                <div className="flex justify-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                </div>
              ) : payments.length > 0 ? (
                <div className="space-y-3">
                  {payments.map((payment) => (
                    <div key={payment.id} className="bg-white p-3 rounded-md border border-gray-200">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                              payment.isDeposit ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                            }`}>
                              {payment.isDeposit ? 'Deposit' : 'Payment'}
                            </span>
                            <span className="text-xs text-gray-600">
                              {formatDate(payment.createdAt)}
                            </span>
                          </div>
                          <div className="mt-1">
                            <span className="text-sm font-medium">{formatCurrency(payment.amount)}</span>
                            <span className="text-xs text-gray-600 ml-2">via {payment.paymentType}</span>
                          </div>
                          {payment.referenceNumber && (
                            <div className="text-xs text-gray-600 mt-1">
                              Ref: {payment.referenceNumber}
                            </div>
                          )}
                          {payment.notes && (
                            <div className="text-xs text-gray-600 mt-1">
                              Note: {payment.notes}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4 text-gray-500 text-sm">
                  No payments recorded for this rental
                </div>
              )}
            </div>

            {/* Additional Notes */}
            {rental.notes && (
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-medium text-gray-900 mb-3 text-sm">Additional Notes</h3>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{rental.notes}</p>
              </div>
            )}

            {/* Transaction Timeline */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-medium text-gray-900 mb-3 text-sm">Transaction Timeline</h3>
              <div className="space-y-4">
                <div className="flex items-start">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-green-100 flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-green-600"></div>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-900">Rental Created</p>
                    <p className="text-sm text-gray-600">{formatDate(rental.createdAt)}</p>
                  </div>
                </div>
                
                {rental.status === 'PAID' && (
                  <div className="flex items-start">
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center">
                      <div className="w-2 h-2 rounded-full bg-blue-600"></div>
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-900">Payment Completed</p>
                      <p className="text-sm text-gray-600">Status updated to PAID</p>
                    </div>
                  </div>
                )}
                
                {rental.returnedAt && (
                  <div className="flex items-start">
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-green-100 flex items-center justify-center">
                      <div className="w-2 h-2 rounded-full bg-green-600"></div>
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-900">Item Returned</p>
                      <p className="text-sm text-gray-600">{formatDate(rental.returnedAt)}</p>
                    </div>
                  </div>
                )}
                
                {rental.status === 'COMPLETED' && (
                  <div className="flex items-start">
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-green-100 flex items-center justify-center">
                      <div className="w-2 h-2 rounded-full bg-green-600"></div>
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-900">Transaction Completed</p>
                      <p className="text-sm text-gray-600">All payments settled and item returned</p>
                    </div>
                  </div>
                )}
                
                {rental.status === 'CANCELLED' && (
                  <div className="flex items-start">
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center">
                      <div className="w-2 h-2 rounded-full bg-gray-600"></div>
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-900">Rental Cancelled</p>
                      <p className="text-sm text-gray-600">Transaction was cancelled</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        
        {/* Fixed Footer */}
        <div className="border-t border-gray-200 p-6 flex-shrink-0">
          <div className="flex justify-end">
            <button
              onClick={onClose}
              className="px-5 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Cancel Rental Modal Component
function CancelRentalModal({ 
  rental, 
  onClose, 
  onSave 
}: { 
  rental: RentalTransaction; 
  onClose: () => void; 
  onSave: () => void; 
}) {
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await rentalTransactionApi.cancelRental(rental.id!, reason || undefined);
      window.showToast('Rental cancelled successfully!', 'success');
      onSave();
      onClose();
    } catch (error) {
      console.error('Error cancelling rental:', error);
      window.showToast(`Failed to cancel rental: ${error instanceof Error ? error.message : 'Unknown error'}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-800">Cancel Rental</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">✕</button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-yellow-800">Warning</h3>
                <div className="mt-2 text-sm text-yellow-700">
                  <p>Are you sure you want to cancel this rental? This action cannot be undone.</p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <div className="text-sm font-medium text-gray-700 mb-2">Rental Details</div>
            <div className="bg-gray-50 p-3 rounded-md text-sm">
              <div className="grid grid-cols-2 gap-2">
                <div className="text-gray-600">Customer:</div>
                <div className="font-medium">{rental.customerName}</div>
                
                <div className="text-gray-600">Item:</div>
                <div className="font-medium">{rental.rentalItem.name}</div>
                
                <div className="text-gray-600">Status:</div>
                <div>{rental.status}</div>
                
                <div className="text-gray-600">Amount:</div>
                <div>KES {rental.totalAmount.toFixed(2)}</div>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Cancellation Reason (Optional)
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter reason for cancellation..."
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100"
              disabled={loading}
            >
              Keep Rental
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
              disabled={loading}
            >
              {loading ? 'Cancelling...' : 'Cancel Rental'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Delete Confirmation Modal Component
function DeleteConfirmationModal({ 
  rental, 
  onClose, 
  onSave 
}: { 
  rental: RentalTransaction; 
  onClose: () => void; 
  onSave: () => void; 
}) {
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!rental.id) return;
    
    setLoading(true);
    try {
      await rentalTransactionApi.deleteRentalTransaction(rental.id);
      window.showToast('Rental transaction deleted successfully!', 'success');
      onSave();
      onClose();
    } catch (error) {
      console.error('Error deleting rental transaction:', error);
      window.showToast(`Failed to delete rental: ${error instanceof Error ? error.message : 'Unknown error'}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-800">Delete Rental</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">✕</button>
        </div>
        
        <div className="p-6 space-y-4">
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Danger Zone</h3>
                <div className="mt-2 text-sm text-red-700">
                  <p>This action cannot be undone. This will permanently delete the rental transaction and all associated payment records.</p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <div className="text-sm font-medium text-gray-700 mb-2">Rental Details to be Deleted</div>
            <div className="bg-gray-50 p-3 rounded-md text-sm">
              <div className="grid grid-cols-2 gap-2">
                <div className="text-gray-600">Customer:</div>
                <div className="font-medium">{rental.customerName}</div>
                
                <div className="text-gray-600">Item:</div>
                <div className="font-medium">{rental.rentalItem.name}</div>
                
                <div className="text-gray-600">Status:</div>
                <div>{rental.status}</div>
                
                <div className="text-gray-600">Amount:</div>
                <div>KES {rental.totalAmount.toFixed(2)}</div>
                
                <div className="text-gray-600">Phone:</div>
                <div>{rental.customerPhone}</div>
                
                <div className="text-gray-600">Created:</div>
                <div>{rental.createdAt ? new Date(rental.createdAt).toLocaleDateString() : 'N/A'}</div>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
              disabled={loading}
            >
              {loading ? 'Deleting...' : 'Delete Permanently'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Main Rental Management Component
export default function RentalManagement() {
  const [rentalTransactions, setRentalTransactions] = useState<RentalTransaction[]>([]);
  const [isRentModalOpen, setIsRentModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [selectedRental, setSelectedRental] = useState<RentalTransaction | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showViewDetailsModal, setShowViewDetailsModal] = useState(false);
  const [showPayments, setShowPayments] = useState(false);
  const [payments, setPayments] = useState<RentalPayment[]>([]);
  
  // Add search state
  const [searchTerm, setSearchTerm] = useState('');
  
  // Add pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10); // Users can change this

  const loadPayments = async (rentalId: number) => {
    try {
      const paymentData = await rentalTransactionApi.getRentalPayments(rentalId);
      setPayments(paymentData);
    } catch (error) {
      console.error('Error loading payments:', error);
    }
  };

  const handlePayment = (rental: RentalTransaction) => {
    setSelectedRental(rental);
    setShowPaymentModal(true);
  };

  const handleReturn = (rental: RentalTransaction) => {
    setSelectedRental(rental);
    setShowReturnModal(true);
  };

  const handleCancel = (rental: RentalTransaction) => {
    setSelectedRental(rental);
    setShowCancelModal(true);
  };

  const handleDelete = (rental: RentalTransaction) => {
    setSelectedRental(rental);
    setShowDeleteModal(true);
  };

  const handleViewDetails = (rental: RentalTransaction) => {
    setSelectedRental(rental);
    setShowViewDetailsModal(true);
  };

  const handleViewPayments = async (rental: RentalTransaction) => {
    setSelectedRental(rental);
    if (rental.id) {
      await loadPayments(rental.id);
      setShowPayments(true);
    }
  };

  useEffect(() => {
    loadRentalTransactions();
  }, []);

  const loadRentalTransactions = async () => {
    try {
      setLoading(true);
      const transactions = await rentalTransactionApi.getRentalTransactions();
      setRentalTransactions(transactions);
    } catch (error) {
      console.error('Error loading rental transactions:', error);
     window.showToast("Failed to load rental transactions","error")
    } finally {
      setLoading(false);
    }
  };

  // Filter transactions based on active tab and search term
  const filteredTransactions = rentalTransactions.filter(transaction => {
    // First filter by tab
    let matchesTab = false;
    if (activeTab === 'all') matchesTab = true;
    else if (activeTab === 'active') matchesTab = transaction.status === 'PAID';
    else if (activeTab === 'overdue') {
      const expectedReturn = new Date(transaction.expectedReturnDate);
      const today = new Date();
      matchesTab = transaction.status === 'PAID' && expectedReturn < today;
    }
    else if (activeTab === 'pending_payment') {
      matchesTab = transaction.status === 'COMPLETED_PENDING_PAYMENT';
    }
    else if (activeTab === 'pending_return') {
      matchesTab = transaction.status === 'COMPLETED_PENDING_RETURN';
    }
    else matchesTab = transaction.status === activeTab.toUpperCase();
    
    // Then filter by search term (customer name)
    const matchesSearch = searchTerm === '' || 
      transaction.customerName.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesTab && matchesSearch;
  });

  // Calculate pagination
  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentTransactions = filteredTransactions.slice(indexOfFirstItem, indexOfLastItem);
  
  // Handle page change
  const handlePageChange = (pageNumber: number) => {
    setCurrentPage(pageNumber);
  };

  // Handle items per page change
  const handleItemsPerPageChange = (value: number) => {
    setItemsPerPage(value);
    setCurrentPage(1); // Reset to first page when changing items per page
  };

  const getStatusBadge = (status: string) => {
    const statusClasses: Record<string, string> = {
      PENDING: 'bg-yellow-100 text-yellow-800',
      PAID: 'bg-blue-100 text-blue-800',
      COMPLETED: 'bg-green-100 text-green-800',
      OVERDUE: 'bg-red-100 text-red-800',
      CANCELLED: 'bg-gray-100 text-gray-800',
      COMPLETED_PENDING_RETURN: 'bg-orange-100 text-orange-800',
      COMPLETED_PENDING_PAYMENT: 'bg-purple-100 text-purple-800'
    };
    
    // Format display text (remove underscores)
    const displayText = status.toLowerCase()
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusClasses[status] || 'bg-gray-100 text-gray-800'}`}>
        {displayText}
      </span>
    );
  };

  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Rental Management</h1>
        <p className="text-gray-600">Manage tool and equipment rentals</p>
      </div>
      
      <div className="bg-white shadow rounded-lg p-6 mb-6">
        {/* Search and New Rental Button */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-6 space-y-4 md:space-y-0">
          
          
          <div className="flex space-x-4 w-full md:w-auto">
            {/* Search Input */}
            <div className="relative flex-1 md:flex-none">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search by customer name..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1); // Reset to first page when searching
                  }}
                  className="w-full md:w-64 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pl-10"
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                {searchTerm && (
                  <button
                    onClick={() => {
                      setSearchTerm('');
                      setCurrentPage(1);
                    }}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    <svg className="h-5 w-5 text-gray-400 hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
            
            <button 
              className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 whitespace-nowrap"
              onClick={() => setIsRentModalOpen(true)}
            >
              New Rental
            </button>
          </div>
        </div>
        
        {/* Items per page selector */}
        <div className="flex justify-between items-center mb-4">
  <div className="text-sm text-gray-600">
    Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, filteredTransactions.length)} of {filteredTransactions.length} transactions
    {searchTerm && (
      <span className="ml-2">
        matching &quot;<span className="font-semibold">{searchTerm}</span>&quot;
      </span>
    )}
  </div>
</div>
        
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rental Details</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Dates</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {currentTransactions.map(transaction => (
                    <tr key={transaction.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">{transaction.rentalItem.name}</div>
                        <div className="text-sm text-gray-500">Qty: {transaction.quantityRented}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">{transaction.customerName}</div>
                        <div className="text-sm text-gray-500">{transaction.customerPhone}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">
                          {new Date(transaction.rentalStartDate).toLocaleDateString()}
                        </div>
                        <div className="text-sm text-gray-500">
                          → {new Date(transaction.expectedReturnDate).toLocaleDateString()}
                        </div>
                        {transaction.returnedAt && (
                          <div className="text-sm text-green-600">
                            Returned: {new Date(transaction.returnedAt).toLocaleDateString()}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">
                          KES {transaction.totalAmount.toFixed(2)}
                        </div>
                        <div className="text-sm text-gray-500">
                          Deposit: KES {transaction.depositPaid.toFixed(2)}
                        </div>
                        {transaction.balanceDue && transaction.balanceDue > 0 && (
                          <div className="text-sm text-red-600">
                            Balance: KES {transaction.balanceDue.toFixed(2)}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {getStatusBadge(transaction.status)}
                      </td>

                      <td className="px-6 py-4 text-sm font-medium space-x-3">
                        {/* View Details Button - Always shown */}
                        <button
                          onClick={() => handleViewDetails(transaction)}
                          className="text-blue-600 hover:text-blue-900"
                          title="View Details"
                        >
                          <svg className="w-4 h-4 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        </button>
                        
                        {/* Status-based actions */}
                        {transaction.status === 'PENDING' && (
                          <>
                            <button
                              onClick={() => handlePayment(transaction)}
                              className="text-green-600 hover:text-green-900"
                            >
                              Payment
                            </button>
                            <button
                              onClick={() => handleReturn(transaction)}
                              className="text-blue-600 hover:text-blue-900"
                            >
                              Return
                            </button>
                          </>
                        )}
                         {transaction.status === 'PARTIALLY_PAID' && (
                          <>
                            <button
                              onClick={() => handlePayment(transaction)}
                              className="text-green-600 hover:text-green-900"
                            >
                              Payment
                            </button>
                            <button
                              onClick={() => handleReturn(transaction)}
                              className="text-blue-600 hover:text-blue-900"
                            >
                              Return
                            </button>
                          </>
                        )}
                        
                        {transaction.status === 'COMPLETED_PENDING_PAYMENT' && (
                          <button
                            onClick={() => handlePayment(transaction)}
                            className="text-green-600 hover:text-green-900"
                          >
                            Payment
                          </button>
                        )}
                        
                        {transaction.status === 'COMPLETED_PENDING_RETURN' && (
                          <button
                            onClick={() => handleReturn(transaction)}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            Return
                          </button>
                        )}
                        
                        {/* Cancel button - shown for PENDING and PAID statuses */}
                        {(transaction.status === 'PENDING' || transaction.status === 'PAID') && (
                          <button
                            onClick={() => handleCancel(transaction)}
                            className="text-orange-600 hover:text-orange-900"
                          >
                            Cancel
                          </button>
                        )}
                        
                        {/* Delete button - shown for CANCELLED and COMPLETED statuses */}
                        {(transaction.status === 'CANCELLED' || transaction.status === 'COMPLETED'||transaction.status === 'PAID') && (
                          <button
                            onClick={() => handleDelete(transaction)}
                            className="text-red-600 hover:text-red-900"
                          >
                            Delete
                          </button>
                        )}
                        
                        {/* Always show Payments button for all statuses */}
                        
                      </td>
                    </tr>
                  ))}
                  {filteredTransactions.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                        {searchTerm 
                          ? `No rental transactions found matching "${searchTerm}"`
                          : 'No rental transactions found.'
                        }
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            
            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-200">
                <div className="text-sm text-gray-700">
                  Page <span className="font-medium">{currentPage}</span> of <span className="font-medium">{totalPages}</span>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className={`px-3 py-1 rounded-md text-sm ${
                      currentPage === 1
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Previous
                  </button>
                  
                  {/* Page numbers */}
                  <div className="flex space-x-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (currentPage <= 3) {
                        pageNum = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = currentPage - 2 + i;
                      }
                      
                      return (
                        <button
                          key={pageNum}
                          onClick={() => handlePageChange(pageNum)}
                          className={`px-3 py-1 rounded-md text-sm ${
                            currentPage === pageNum
                              ? 'bg-blue-600 text-white'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>
                  
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className={`px-3 py-1 rounded-md text-sm ${
                      currentPage === totalPages
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
      
      {isRentModalOpen && (
        <RentItemModal
          onClose={() => setIsRentModalOpen(false)}
          onSave={loadRentalTransactions}
        />
      )}
      
      {showPaymentModal && selectedRental && (
        <PaymentModal
          rental={selectedRental}
          onClose={() => setShowPaymentModal(false)}
          onSave={loadRentalTransactions}
        />
      )}
      
      {showReturnModal && selectedRental && (
        <ReturnModal
          rental={selectedRental}
          onClose={() => setShowReturnModal(false)}
          onSave={loadRentalTransactions}
        />
      )}
      
      {showCancelModal && selectedRental && (
        <CancelRentalModal
          rental={selectedRental}
          onClose={() => setShowCancelModal(false)}
          onSave={loadRentalTransactions}
        />
      )}
      
      {showDeleteModal && selectedRental && (
        <DeleteConfirmationModal
          rental={selectedRental}
          onClose={() => setShowDeleteModal(false)}
          onSave={loadRentalTransactions}
        />
      )}
      
      {showViewDetailsModal && selectedRental && (
        <ViewRentalDetailsModal
          rental={selectedRental}
          onClose={() => setShowViewDetailsModal(false)}
        />
      )}
    </div>
  );
  
  function PaymentModal({ 
    rental, 
    onClose, 
    onSave 
  }: { 
    rental: RentalTransaction; 
    onClose: () => void; 
    onSave: () => void; 
  }) {
    const [formData, setFormData] = useState({
      amount: rental.balanceDue || 0,
      paymentType: 'CASH',
      referenceNumber: '',
      notes: '',
      isDeposit: false
    });

    const paymentTypes = [
      { value: 'CASH', label: 'Cash' },
      { value: 'MPESA', label: 'M-Pesa' },
      { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
      { value: 'CARD', label: 'Card' }
    ];

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      try {
        // Process payment
        await rentalTransactionApi.processPayment(rental.id!, formData);
        
        // Get updated balance
        const updatedBalance = await rentalTransactionApi.getBalanceDue(rental.id!);
        
        // Check if payment covers the full balance
        if (updatedBalance <= 0) {
          // Full payment made - update status based on return status
          if (rental.status === 'PAID' && !rental.returnedAt) {
            // Item not returned yet - mark as COMPLETED_PENDING_RETURN
            await rentalTransactionApi.updateRentalStatus(rental.id!, 'COMPLETED_PENDING_RETURN');
          } else if (rental.returnedAt || rental.status === 'COMPLETED_PENDING_PAYMENT') {
            // Item already returned - mark as COMPLETED
            await rentalTransactionApi.updateRentalStatus(rental.id!, 'COMPLETED');
          }
        }
        // Note: If payment doesn't cover full balance, status remains as is
        
        window.showToast('Payment processed successfully', 'success');
        onSave();
        onClose();
      } catch (error) {
        console.error('Error processing payment:', error);
        window.showToast('Failed to process payment', 'error');
      }
    };

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
          <div className="flex justify-between items-center p-6 border-b">
            <h2 className="text-xl font-semibold text-gray-800">Process Payment</h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">✕</button>
          </div>
          
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Amount (KES)*</label>
              <input
                type="number"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
                min="0"
                max={rental.balanceDue}
                step="0.01"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <p className="text-sm text-gray-500 mt-1">Balance due: KES {rental.balanceDue?.toFixed(2) || '0.00'}</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Payment Type*</label>
              <select
                value={formData.paymentType}
                onChange={(e) => setFormData({ ...formData, paymentType: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                {paymentTypes.map(type => (
                  <option key={type.value} value={type.value}>{type.label}</option>
                ))}
              </select>
            </div>
            
            {formData.paymentType !== 'CASH' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reference Number*</label>
                <input
                  type="text"
                  value={formData.referenceNumber}
                  onChange={(e) => setFormData({ ...formData, referenceNumber: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required={formData.paymentType !== 'CASH'}
                />
              </div>
            )}
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div className="flex items-center">
              <input
                type="checkbox"
                checked={formData.isDeposit}
                onChange={(e) => setFormData({ ...formData, isDeposit: e.target.checked })}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label className="ml-2 text-sm text-gray-700">This is a deposit payment</label>
            </div>
            
            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
              >
                Process Payment
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }
  
  function ReturnModal({ 
    rental, 
    onClose, 
    onSave 
  }: { 
    rental: RentalTransaction; 
    onClose: () => void; 
    onSave: () => void; 
  }) {
    const [formData, setFormData] = useState({
      returnCondition: 'GOOD',
      damageCharges: 0,
      notes: ''
    });

    const [loading, setLoading] = useState(false);

    const returnConditions = [
      { value: 'EXCELLENT', label: 'Excellent - No issues' },
      { value: 'GOOD', label: 'Good - Minor wear' },
      { value: 'DAMAGED', label: 'Damaged - Requires repair' },
      { value: 'LOST', label: 'Lost - Item not returned' }
    ];

    const calculateLateFees = () => {
      const expectedReturn = new Date(rental.expectedReturnDate);
      const today = new Date();
      const daysLate = Math.max(0, Math.ceil((today.getTime() - expectedReturn.getTime()) / (1000 * 3600 * 24)));
      return daysLate * rental.rentalItem.dailyRate * 0.5; // 50% of daily rate
    };

    const calculateTotalDue = () => {
      const lateFees = calculateLateFees();
      return (rental.balanceDue || 0) + lateFees + formData.damageCharges;
    };

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setLoading(true);
      
      try {
        // Return the item
        const returnedRental = await rentalTransactionApi.returnRentalItem(rental.id!, formData);
        
        // Get updated balance after return (damage charges may have been added)
        const updatedBalance = await rentalTransactionApi.getBalanceDue(rental.id!);
        
        // Check if payment is complete and update status accordingly
        
        window.showToast('Item returned successfully!', 'success');
        onSave();
        onClose();
      } catch (error) {
        console.error('Error returning item:', error);
        window.showToast(`Failed to return item: ${error instanceof Error ? error.message : 'Unknown error occurred'}`, 'error');
      } finally {
        setLoading(false);
      }
    };

    const lateFees = calculateLateFees();
    const totalDue = calculateTotalDue();

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg shadow-xl w-full max-w-md max-h-[90vh] flex flex-col">
          {/* Fixed Header */}
          <div className="flex justify-between items-center p-6 border-b border-gray-200 flex-shrink-0">
            <h2 className="text-xl font-semibold text-gray-800">Return Item</h2>
            <button 
              onClick={onClose} 
              className="text-gray-500 hover:text-gray-700 text-2xl w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100"
              disabled={loading}
              aria-label="Close"
            >
              ✕
            </button>
          </div>
          
          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto">
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Return Condition*</label>
                <select
                  value={formData.returnCondition}
                  onChange={(e) => setFormData({ ...formData, returnCondition: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  required
                  disabled={loading}
                >
                  {returnConditions.map(condition => (
                    <option key={condition.value} value={condition.value}>{condition.label}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Damage Charges (KES)</label>
                <input
                  type="number"
                  value={formData.damageCharges}
                  onChange={(e) => setFormData({ ...formData, damageCharges: parseFloat(e.target.value) || 0 })}
                  min="0"
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  disabled={loading}
                  placeholder="0.00"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
                  placeholder="Describe any damage or issues with the returned item..."
                  disabled={loading}
                />
              </div>
              
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <h3 className="font-medium text-gray-900 mb-3 text-sm">Return Summary</h3>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="text-gray-600">Item:</div>
                  <div className="text-right font-medium text-gray-900">{rental.rentalItem.name}</div>
                  
                  <div className="text-gray-600">Outstanding Balance:</div>
                  <div className="text-right">KES {(rental.balanceDue || 0).toFixed(2)}</div>
                  
                  <div className="text-gray-600">
                    Late Fees (
                    {Math.max(0, Math.ceil((new Date().getTime() - new Date(rental.expectedReturnDate).getTime()) / (1000 * 3600 * 24)))} 
                    days):
                  </div>
                  <div className={`text-right ${lateFees > 0 ? 'text-red-600 font-medium' : ''}`}>
                    KES {lateFees.toFixed(2)}
                  </div>
                  
                  <div className="text-gray-600">Damage Charges:</div>
                  <div className={`text-right ${formData.damageCharges > 0 ? 'text-red-600 font-medium' : ''}`}>
                    KES {formData.damageCharges.toFixed(2)}
                  </div>
                  
                  <div className="font-medium text-gray-900 border-t pt-2 mt-1">Total Due:</div>
                  <div className="text-right font-bold border-t pt-2 mt-1 text-green-600">
                    KES {totalDue.toFixed(2)}
                  </div>
                </div>
                
                {formData.returnCondition === 'LOST' && (
                  <div className="mt-3 p-3 bg-red-50 border border-red-100 rounded-md">
                    <p className="text-sm text-red-700 flex items-start gap-2">
                      <span className="mt-0.5">⚠️</span>
                      <span>Warning: Marking as LOST will remove this item from inventory.</span>
                    </p>
                  </div>
                )}
                
                {formData.returnCondition === 'DAMAGED' && (
                  <div className="mt-3 p-3 bg-yellow-50 border border-yellow-100 rounded-md">
                    <p className="text-sm text-yellow-700 flex items-start gap-2">
                      <span className="mt-0.5">⚠️</span>
                      <span>Item will be marked for repair and unavailable for rental.</span>
                    </p>
                  </div>
                )}
              </div>
            </form>
          </div>
          
          {/* Fixed Footer with Action Buttons */}
          <div className="border-t border-gray-200 p-6 flex-shrink-0">
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 font-medium transition-colors"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                onClick={handleSubmit}
                className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 font-medium transition-colors flex items-center justify-center min-w-[120px]"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                    Processing...
                  </>
                ) : (
                  'Process Return'
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }
}