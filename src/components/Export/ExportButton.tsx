import { Download, FileText, BarChart3 } from 'lucide-react';
import { Button } from '../ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { exportComplaintToPDF, exportComplaintsListToPDF, exportAnalyticsToPDF } from '../../utils/pdfExport';
import type { Complaint } from '../../lib/mockApi';
import { useTranslation } from 'react-i18next';

interface ExportButtonProps {
  complaints: Complaint[];
  selectedComplaint?: Complaint;
}

const ExportButton = ({ complaints, selectedComplaint }: ExportButtonProps) => {
  const { t } = useTranslation();

  const handleExportSingle = async () => {
    if (selectedComplaint) {
      await exportComplaintToPDF(selectedComplaint);
    }
  };

  const handleExportAll = async () => {
    await exportComplaintsListToPDF(complaints, 'All Complaints Report');
  };

  const handleExportPending = async () => {
    const pendingComplaints = complaints.filter(c => c.status === 'pending');
    await exportComplaintsListToPDF(pendingComplaints, 'Pending Complaints Report');
  };

  const handleExportCompleted = async () => {
    const completedComplaints = complaints.filter(c => c.status === 'completed');
    await exportComplaintsListToPDF(completedComplaints, 'Completed Complaints Report');
  };

  const handleExportHighPriority = async () => {
    const highPriorityComplaints = complaints.filter(c => c.priority === 'high');
    await exportComplaintsListToPDF(highPriorityComplaints, 'High Priority Complaints Report');
  };

  const handleExportAnalytics = async () => {
    await exportAnalyticsToPDF('analytics-dashboard', 'Analytics Report');
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="ml-2">
          <Download className="h-4 w-4 mr-2" />
          {t('common.export')}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        {selectedComplaint && (
          <>
            <DropdownMenuItem onClick={handleExportSingle}>
              <FileText className="h-4 w-4 mr-2" />
              Export Selected Complaint
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}
        
        <DropdownMenuItem onClick={handleExportAll}>
          <FileText className="h-4 w-4 mr-2" />
          Export All Complaints
        </DropdownMenuItem>
        
        <DropdownMenuItem onClick={handleExportPending}>
          <FileText className="h-4 w-4 mr-2" />
          Export Pending Complaints
        </DropdownMenuItem>
        
        <DropdownMenuItem onClick={handleExportCompleted}>
          <FileText className="h-4 w-4 mr-2" />
          Export Completed Complaints
        </DropdownMenuItem>
        
        <DropdownMenuItem onClick={handleExportHighPriority}>
          <FileText className="h-4 w-4 mr-2" />
          Export High Priority
        </DropdownMenuItem>
        
        <DropdownMenuSeparator />
        
        <DropdownMenuItem onClick={handleExportAnalytics}>
          <BarChart3 className="h-4 w-4 mr-2" />
          Export Analytics
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default ExportButton;