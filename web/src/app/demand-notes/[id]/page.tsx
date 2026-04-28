'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { demandNoteApi } from '@/lib/api/inventory';
import { DemandNote } from '@/types/inventory';
import { Button } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { AppLayout } from '@/components/layout';
import { PrintableDemandNote } from '@/components/PrintableDemandNote';
import { useReactToPrint } from 'react-to-print';

export default function DemandNoteViewPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [demand, setDemand] = useState<DemandNote | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const printRef = useRef<HTMLDivElement>(null);

  const isAdmin = user?.roles?.includes('admin');
  const isOwner = demand?.requestingOfficer?._id === user?.id;

  useEffect(() => {
    const loadDemand = async () => {
      try {
        setLoading(true);
        const result = await demandNoteApi.getById(params.id as string);
        setDemand(result);
      } catch (err: any) {
        console.error('Failed to load demand note:', err);
        setError(err.message || 'Failed to load demand note');
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      loadDemand();
    }
  }, [params.id]);

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: demand?.demandNumber || 'Demand Note',
  });

  const handleSubmit = async () => {
    if (!demand || demand.status !== 'draft') return;
    
    try {
      await demandNoteApi.submit(demand._id);
      // Reload the demand note
      const result = await demandNoteApi.getById(demand._id);
      setDemand(result);
    } catch (err: any) {
      console.error('Failed to submit demand note:', err);
      alert(err.message || 'Failed to submit demand note');
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      draft: 'bg-gray-100 text-gray-800',
      submitted: 'bg-blue-100 text-blue-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      issued: 'bg-purple-100 text-purple-800',
      received: 'bg-teal-100 text-teal-800',
      cancelled: 'bg-orange-100 text-orange-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getPriorityColor = (priority: string) => {
    const colors: Record<string, string> = {
      low: 'bg-blue-100 text-blue-800',
      medium: 'bg-yellow-100 text-yellow-800',
      high: 'bg-orange-100 text-orange-800',
      urgent: 'bg-red-100 text-red-800',
    };
    return colors[priority] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading demand note...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (error || !demand) {
    return (
      <AppLayout>
        <div className="text-center py-12">
          <svg
            className="mx-auto h-12 w-12 text-red-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">Error</h3>
          <p className="mt-1 text-sm text-gray-500">{error || 'Demand note not found'}</p>
          <Button className="mt-4" onClick={() => router.push('/demand-notes')}>
            Back to List
          </Button>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">{demand.demandNumber}</h1>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(demand.status)}`}>
                {demand.status.charAt(0).toUpperCase() + demand.status.slice(1)}
              </span>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getPriorityColor(demand.priority)}`}>
                {demand.priority.charAt(0).toUpperCase() + demand.priority.slice(1)} Priority
              </span>
            </div>
            <p className="text-gray-600 mt-1">Created on {new Date(demand.createdAt).toLocaleDateString()}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => router.push('/demand-notes')}>
              Back to List
            </Button>
            <Button variant="outline" onClick={() => handlePrint()}>
              Print
            </Button>
            {isOwner && demand.status === 'draft' && (
              <Button onClick={handleSubmit}>
                Submit for Approval
              </Button>
            )}
          </div>
        </div>

        {/* Details Card */}
        <div className="bg-white shadow-md rounded-lg overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div>
                <label className="text-sm font-medium text-gray-500">Fiscal Year</label>
                <p className="mt-1 text-gray-900">{demand.fiscalYear}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Purpose</label>
                <p className="mt-1 text-gray-900">{demand.purpose}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Requesting Officer</label>
                <p className="mt-1 text-gray-900">{demand.requestingOfficer?.name || 'N/A'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Requesting Unit</label>
                <p className="mt-1 text-gray-900">{demand.requestingOrgUnit?.name || 'N/A'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Request Date</label>
                <p className="mt-1 text-gray-900">{new Date(demand.requestDate).toLocaleDateString()}</p>
              </div>
              {demand.remarks && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Remarks</label>
                  <p className="mt-1 text-gray-900">{demand.remarks}</p>
                </div>
              )}
            </div>
          </div>

          {/* Items Table */}
          <div className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Items ({demand.items.length})</h2>
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Item Code</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Item Name</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Specification</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Unit</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Requested</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Approved</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Issued</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Remarks</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {demand.items.map((item, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{item.itemCode}</td>
                    <td className="px-4 py-3 text-sm text-gray-900">{item.itemName}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{item.specification || '-'}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">{item.unit}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-right text-gray-900">{item.requestedQuantity}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-right text-gray-600">{item.approvedQuantity ?? '-'}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-right text-gray-600">{item.issuedQuantity ?? '-'}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{item.remarks || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Status History */}
        {demand.statusHistory && demand.statusHistory.length > 0 && (
          <div className="bg-white shadow-md rounded-lg p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Status History</h2>
            <div className="flow-root">
              <ul className="-mb-8">
                {demand.statusHistory.map((history, index) => (
                  <li key={index}>
                    <div className="relative pb-8">
                      {index !== demand.statusHistory.length - 1 && (
                        <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200" />
                      )}
                      <div className="relative flex space-x-3">
                        <div>
                          <span className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white ${getStatusColor(history.status)}`}>
                            <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          </span>
                        </div>
                        <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                          <div>
                            <p className="text-sm text-gray-500">
                              Changed to <span className="font-medium text-gray-900">{history.status}</span>
                              {history.remarks && <span className="text-gray-400"> - {history.remarks}</span>}
                            </p>
                          </div>
                          <div className="text-right text-sm whitespace-nowrap text-gray-500">
                            {new Date(history.changedAt).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Hidden print component */}
        <div className="hidden">
          <div ref={printRef}>
            <PrintableDemandNote demand={demand} />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
