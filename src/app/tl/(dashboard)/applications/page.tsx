'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  IconCheck,
  IconX,
  IconEye,
  IconUser,
  IconMail,
  IconPhone,
  IconCalendar,
  IconLoader2
} from '@tabler/icons-react';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import {
  getTLManagerApplications,
  approveManagerApplication,
  rejectManagerApplication
} from '@/lib/actions/tl.actions';

interface Application {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  experience: string | null;
  why: string | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  appliedAt: string;
  reviewedAt?: string | null;
  rejectionReason?: string | null;
}

export default function TLApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApplication, setSelectedApplication] =
    useState<Application | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    loadApplications();
  }, []);

  async function loadApplications() {
    try {
      setLoading(true);
      const result = await getTLManagerApplications();
      if (result) {
        setApplications(
          result.map((app) => ({
            id: app.id,
            fullName: app.fullName,
            email: app.email,
            phone: app.phone || '',
            experience: app.experience,
            why: app.message,
            status: app.status,
            appliedAt: app.appliedAt,
            reviewedAt: app.reviewedAt,
            rejectionReason: app.rejectionReason
          }))
        );
      }
    } catch (error) {
      console.error('Failed to load applications:', error);
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  }

  const pendingApplications = applications.filter(
    (a) => a.status === 'PENDING'
  );
  const approvedApplications = applications.filter(
    (a) => a.status === 'APPROVED'
  );
  const rejectedApplications = applications.filter(
    (a) => a.status === 'REJECTED'
  );

  const handleViewApplication = (app: Application) => {
    setSelectedApplication(app);
    setIsViewDialogOpen(true);
  };

  const handleApprove = async (app: Application) => {
    setIsProcessing(true);
    try {
      const result = await approveManagerApplication(app.id);
      if (result.success) {
        toast.success(`Application from ${app.fullName} has been approved`);
        loadApplications();
        setIsViewDialogOpen(false);
      } else {
        toast.error(result.error || 'Failed to approve application');
      }
    } catch (error) {
      toast.error('Failed to approve application');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRejectClick = (app: Application) => {
    setSelectedApplication(app);
    setRejectionReason('');
    setIsRejectDialogOpen(true);
  };

  const handleRejectConfirm = async () => {
    if (!rejectionReason.trim()) {
      toast.error('Please provide a reason for rejection');
      return;
    }
    setIsProcessing(true);
    try {
      const result = await rejectManagerApplication(
        selectedApplication!.id,
        rejectionReason
      );
      if (result.success) {
        toast.success(
          `Application from ${selectedApplication?.fullName} has been rejected`
        );
        loadApplications();
        setIsRejectDialogOpen(false);
        setIsViewDialogOpen(false);
      } else {
        toast.error(result.error || 'Failed to reject application');
      }
    } catch (error) {
      toast.error('Failed to reject application');
    } finally {
      setIsProcessing(false);
    }
  };

  const ApplicationCard = ({
    app,
    showActions = true
  }: {
    app: Application;
    showActions?: boolean;
  }) => (
    <Card className='border-slate-200'>
      <CardContent className='p-4'>
        <div className='flex items-start justify-between'>
          <div className='flex items-start gap-4'>
            <div className='flex h-12 w-12 items-center justify-center rounded-full bg-slate-100'>
              <span className='text-lg font-semibold text-slate-700'>
                {app.fullName.charAt(0)}
              </span>
            </div>
            <div>
              <h3 className='font-semibold text-slate-900'>{app.fullName}</h3>
              <p className='text-sm text-slate-500'>{app.email}</p>
              <p className='mt-1 text-xs text-slate-400'>
                Applied: {new Date(app.appliedAt).toLocaleDateString()}
              </p>
            </div>
          </div>
          <div className='flex items-center gap-2'>
            <Button
              variant='outline'
              size='sm'
              onClick={() => handleViewApplication(app)}
            >
              <IconEye className='mr-1 h-4 w-4' />
              View
            </Button>
            {showActions && app.status === 'PENDING' && (
              <>
                <Button
                  size='sm'
                  className='bg-emerald-600 hover:bg-emerald-700'
                  onClick={() => handleApprove(app)}
                >
                  <IconCheck className='mr-1 h-4 w-4' />
                  Approve
                </Button>
                <Button
                  variant='destructive'
                  size='sm'
                  onClick={() => handleRejectClick(app)}
                >
                  <IconX className='mr-1 h-4 w-4' />
                  Reject
                </Button>
              </>
            )}
            {app.status === 'APPROVED' && (
              <Badge className='bg-emerald-100 text-emerald-700'>
                Approved
              </Badge>
            )}
            {app.status === 'REJECTED' && (
              <Badge variant='destructive'>Rejected</Badge>
            )}
          </div>
        </div>
        <p className='mt-3 line-clamp-2 text-sm text-slate-600'>
          {app.why || app.experience || 'No reason provided'}
        </p>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <div className='flex h-96 items-center justify-center'>
        <IconLoader2 className='h-8 w-8 animate-spin text-emerald-600' />
      </div>
    );
  }

  return (
    <div className='space-y-6'>
      {/* Header */}
      <div>
        <h1 className='text-2xl font-bold text-slate-900'>
          Manager Applications
        </h1>
        <p className='text-slate-500'>
          Review and manage applications to become affiliate managers
        </p>
      </div>

      {/* Tabs */}
      <Tabs defaultValue='pending' className='w-full'>
        <TabsList className='grid w-full grid-cols-3 lg:w-96'>
          <TabsTrigger value='pending' className='relative'>
            Pending
            {pendingApplications.length > 0 && (
              <span className='ml-1.5 rounded-full bg-amber-500 px-1.5 py-0.5 text-xs text-white'>
                {pendingApplications.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value='approved'>Approved</TabsTrigger>
          <TabsTrigger value='rejected'>Rejected</TabsTrigger>
        </TabsList>

        <TabsContent value='pending' className='mt-4 space-y-4'>
          {pendingApplications.length > 0 ? (
            pendingApplications.map((app) => (
              <ApplicationCard key={app.id} app={app} />
            ))
          ) : (
            <Card className='border-slate-200'>
              <CardContent className='flex flex-col items-center justify-center py-12'>
                <div className='flex h-16 w-16 items-center justify-center rounded-full bg-slate-100'>
                  <IconCheck className='h-8 w-8 text-slate-400' />
                </div>
                <p className='mt-4 text-lg font-medium text-slate-600'>
                  No pending applications
                </p>
                <p className='text-sm text-slate-400'>All caught up!</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value='approved' className='mt-4 space-y-4'>
          {approvedApplications.length > 0 ? (
            approvedApplications.map((app) => (
              <ApplicationCard key={app.id} app={app} showActions={false} />
            ))
          ) : (
            <Card className='border-slate-200'>
              <CardContent className='flex flex-col items-center justify-center py-12'>
                <p className='text-slate-500'>No approved applications yet</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value='rejected' className='mt-4 space-y-4'>
          {rejectedApplications.length > 0 ? (
            rejectedApplications.map((app) => (
              <ApplicationCard key={app.id} app={app} showActions={false} />
            ))
          ) : (
            <Card className='border-slate-200'>
              <CardContent className='flex flex-col items-center justify-center py-12'>
                <p className='text-slate-500'>No rejected applications</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* View Application Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className='max-w-lg'>
          <DialogHeader>
            <DialogTitle>Application Details</DialogTitle>
            <DialogDescription>
              Review the manager application
            </DialogDescription>
          </DialogHeader>
          {selectedApplication && (
            <div className='space-y-4'>
              <div className='flex items-center gap-4'>
                <div className='flex h-16 w-16 items-center justify-center rounded-full bg-slate-100'>
                  <span className='text-2xl font-semibold text-slate-700'>
                    {selectedApplication.fullName.charAt(0)}
                  </span>
                </div>
                <div>
                  <h3 className='text-lg font-semibold text-slate-900'>
                    {selectedApplication.fullName}
                  </h3>
                  <p className='text-sm text-slate-500'>
                    {selectedApplication.email}
                  </p>
                </div>
              </div>

              <div className='space-y-3 rounded-lg bg-slate-50 p-4'>
                <div className='flex items-center gap-2 text-sm'>
                  <IconMail className='h-4 w-4 text-slate-400' />
                  <span className='text-slate-600'>
                    {selectedApplication.email}
                  </span>
                </div>
                <div className='flex items-center gap-2 text-sm'>
                  <IconPhone className='h-4 w-4 text-slate-400' />
                  <span className='text-slate-600'>
                    {selectedApplication.phone}
                  </span>
                </div>
                <div className='flex items-center gap-2 text-sm'>
                  <IconCalendar className='h-4 w-4 text-slate-400' />
                  <span className='text-slate-600'>
                    Applied:{' '}
                    {new Date(selectedApplication.appliedAt).toLocaleString()}
                  </span>
                </div>
              </div>

              {selectedApplication.why && (
                <div>
                  <h4 className='mb-1 text-sm font-medium text-slate-700'>
                    Reason for Applying
                  </h4>
                  <p className='text-sm text-slate-600'>
                    {selectedApplication.why}
                  </p>
                </div>
              )}

              {selectedApplication.experience && (
                <div>
                  <h4 className='mb-1 text-sm font-medium text-slate-700'>
                    Referral Experience
                  </h4>
                  <p className='text-sm text-slate-600'>
                    {selectedApplication.experience}
                  </p>
                </div>
              )}

              {selectedApplication.status === 'REJECTED' &&
                selectedApplication.rejectionReason && (
                  <div className='rounded-lg border border-red-200 bg-red-50 p-3'>
                    <h4 className='mb-1 text-sm font-medium text-red-700'>
                      Rejection Reason
                    </h4>
                    <p className='text-sm text-red-600'>
                      {selectedApplication.rejectionReason}
                    </p>
                  </div>
                )}
            </div>
          )}
          {selectedApplication?.status === 'PENDING' && (
            <DialogFooter className='gap-2'>
              <Button
                variant='destructive'
                onClick={() => handleRejectClick(selectedApplication)}
                disabled={isProcessing}
              >
                <IconX className='mr-1 h-4 w-4' />
                Reject
              </Button>
              <Button
                className='bg-emerald-600 hover:bg-emerald-700'
                onClick={() => handleApprove(selectedApplication)}
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <span className='flex items-center gap-2'>
                    <span className='h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent' />
                    Processing...
                  </span>
                ) : (
                  <>
                    <IconCheck className='mr-1 h-4 w-4' />
                    Approve
                  </>
                )}
              </Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>

      {/* Reject Confirmation Dialog */}
      <Dialog open={isRejectDialogOpen} onOpenChange={setIsRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Application</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting this application.
            </DialogDescription>
          </DialogHeader>
          <div className='space-y-4'>
            <Textarea
              placeholder='Enter rejection reason...'
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              rows={4}
            />
          </div>
          <DialogFooter>
            <Button
              variant='outline'
              onClick={() => setIsRejectDialogOpen(false)}
              disabled={isProcessing}
            >
              Cancel
            </Button>
            <Button
              variant='destructive'
              onClick={handleRejectConfirm}
              disabled={isProcessing}
            >
              {isProcessing ? 'Rejecting...' : 'Confirm Rejection'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
