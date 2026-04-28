'use client';

import { DemandNote } from '@/types/inventory';

interface PrintableDemandNoteProps {
  demand: DemandNote;
}

export function PrintableDemandNote({ demand }: PrintableDemandNoteProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="print-container">
      {/* Print Button (hidden when printing) */}
      <div className="no-print mb-4">
        <button
          onClick={handlePrint}
          className="bg-primary-600 text-white px-6 py-2 rounded-md hover:bg-primary-700"
        >
          Print Demand Note
        </button>
      </div>

      {/* A4 Printable Document */}
      <div className="a4-page bg-white p-12 shadow-lg mx-auto">
        {/* Header */}
        <div className="text-center mb-8 border-b-2 border-gray-800 pb-4">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            BANGLADESH FOOD SAFETY AUTHORITY
          </h1>
          <h2 className="text-xl font-semibold text-gray-800 mb-1">
            {demand.requestingOrgUnit.name}
          </h2>
          <h3 className="text-lg font-medium text-gray-700">
            STOCK DEMAND NOTE
          </h3>
        </div>

        {/* Document Info */}
        <div className="grid grid-cols-2 gap-x-8 gap-y-2 mb-6 text-sm">
          <div className="flex">
            <span className="font-semibold w-40">Demand Number:</span>
            <span>{demand.demandNumber}</span>
          </div>
          <div className="flex">
            <span className="font-semibold w-40">Fiscal Year:</span>
            <span>{demand.fiscalYear}</span>
          </div>
          <div className="flex">
            <span className="font-semibold w-40">Request Date:</span>
            <span>{new Date(demand.requestDate).toLocaleDateString()}</span>
          </div>
          <div className="flex">
            <span className="font-semibold w-40">Priority:</span>
            <span className="uppercase font-medium">{demand.priority}</span>
          </div>
          <div className="flex">
            <span className="font-semibold w-40">Requesting Officer:</span>
            <span>
              {demand.requestingOfficer.name.full} ({demand.requestingOfficer.rank})
            </span>
          </div>
          <div className="flex">
            <span className="font-semibold w-40">Employee ID:</span>
            <span>{demand.requestingOfficer.employeeId}</span>
          </div>
        </div>

        {/* Purpose */}
        <div className="mb-6">
          <h4 className="font-semibold text-sm mb-2">Purpose:</h4>
          <p className="text-sm text-gray-700 border border-gray-300 p-3 rounded">
            {demand.purpose}
          </p>
        </div>

        {/* Items Table */}
        <div className="mb-8">
          <h4 className="font-semibold text-sm mb-3">Requested Items:</h4>
          <table className="w-full border-collapse border border-gray-800 text-sm">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-gray-800 px-3 py-2 text-left w-12">S.N.</th>
                <th className="border border-gray-800 px-3 py-2 text-left">Item Code</th>
                <th className="border border-gray-800 px-3 py-2 text-left">Item Name</th>
                <th className="border border-gray-800 px-3 py-2 text-left">Specification</th>
                <th className="border border-gray-800 px-3 py-2 text-center">Unit</th>
                <th className="border border-gray-800 px-3 py-2 text-right">Qty Requested</th>
                {demand.status !== 'draft' && demand.status !== 'submitted' && (
                  <th className="border border-gray-800 px-3 py-2 text-right">Qty Approved</th>
                )}
                <th className="border border-gray-800 px-3 py-2 text-left">Remarks</th>
              </tr>
            </thead>
            <tbody>
              {demand.items.map((item, index) => (
                <tr key={index}>
                  <td className="border border-gray-800 px-3 py-2 text-center">
                    {index + 1}
                  </td>
                  <td className="border border-gray-800 px-3 py-2">{item.itemCode}</td>
                  <td className="border border-gray-800 px-3 py-2">{item.itemName}</td>
                  <td className="border border-gray-800 px-3 py-2">
                    {item.specification || '-'}
                  </td>
                  <td className="border border-gray-800 px-3 py-2 text-center">
                    {item.unit}
                  </td>
                  <td className="border border-gray-800 px-3 py-2 text-right">
                    {item.requestedQuantity}
                  </td>
                  {demand.status !== 'draft' && demand.status !== 'submitted' && (
                    <td className="border border-gray-800 px-3 py-2 text-right">
                      {item.approvedQuantity || '-'}
                    </td>
                  )}
                  <td className="border border-gray-800 px-3 py-2">
                    {item.remarks || '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Remarks */}
        {demand.remarks && (
          <div className="mb-6">
            <h4 className="font-semibold text-sm mb-2">Additional Remarks:</h4>
            <p className="text-sm text-gray-700 border border-gray-300 p-3 rounded">
              {demand.remarks}
            </p>
          </div>
        )}

        {/* Signatures */}
        <div className="grid grid-cols-3 gap-8 mt-12 text-sm">
          <div className="text-center">
            <div className="border-t border-gray-800 pt-2 mt-16">
              <p className="font-semibold">Requested By</p>
              <p className="text-xs mt-1">{demand.requestingOfficer.name.full}</p>
              <p className="text-xs">{demand.requestingOfficer.rank}</p>
              <p className="text-xs">
                Date: {new Date(demand.requestDate).toLocaleDateString()}
              </p>
            </div>
          </div>

          {demand.approvingOfficer && (
            <div className="text-center">
              <div className="border-t border-gray-800 pt-2 mt-16">
                <p className="font-semibold">Approved By</p>
                <p className="text-xs mt-1">{demand.approvingOfficer.name.full}</p>
                <p className="text-xs">{demand.approvingOfficer.rank}</p>
                {demand.approvedDate && (
                  <p className="text-xs">
                    Date: {new Date(demand.approvedDate).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>
          )}

          {demand.issuingOfficer && (
            <div className="text-center">
              <div className="border-t border-gray-800 pt-2 mt-16">
                <p className="font-semibold">Issued By</p>
                <p className="text-xs mt-1">{demand.issuingOfficer.name.full}</p>
                <p className="text-xs">{demand.issuingOfficer.rank}</p>
                {demand.issuedDate && (
                  <p className="text-xs">
                    Date: {new Date(demand.issuedDate).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-12 text-center text-xs text-gray-600 border-t border-gray-300 pt-4">
          <p>This is a computer-generated document</p>
          <p>Document ID: {demand._id}</p>
        </div>
      </div>

      {/* Print Styles */}
      <style jsx>{`
        @media print {
          .no-print {
            display: none !important;
          }
          .a4-page {
            box-shadow: none;
            margin: 0;
            padding: 1cm;
          }
          @page {
            size: A4;
            margin: 1cm;
          }
        }
        .a4-page {
          width: 210mm;
          min-height: 297mm;
        }
      `}</style>
    </div>
  );
}
