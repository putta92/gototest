import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { ContentAccessService } from '@/services/contentAccessService';
import { ContentAssignmentService } from '@/services/contentAssignmentService';
import { ContentAssignment } from '@/types/firebase';

interface UseContentAccessProps {
  contentId?: string;
  contentType?: 'exam' | 'video' | 'pdf';
  autoCheck?: boolean;
}

interface ContentAccessResult {
  hasAccess: boolean;
  reason: 'free' | 'assigned' | 'admin' | 'denied';
  assignment?: ContentAssignment;
  expiryDate?: Date;
  loading: boolean;
  error: string | null;
  checkAccess: () => Promise<void>;
}

export function useContentAccess({
  contentId,
  contentType,
  autoCheck = true
}: UseContentAccessProps = {}): ContentAccessResult {
  const { user } = useAuth();
  const [hasAccess, setHasAccess] = useState(false);
  const [reason, setReason] = useState<'free' | 'assigned' | 'admin' | 'denied'>('denied');
  const [assignment, setAssignment] = useState<ContentAssignment | undefined>();
  const [expiryDate, setExpiryDate] = useState<Date | undefined>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkAccess = async () => {
    if (!user || !contentId || !contentType) {
      setHasAccess(false);
      setReason('denied');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await ContentAccessService.checkContentAccess(
        user.id,
        contentId,
        contentType,
        user.role
      );

      setHasAccess(result.hasAccess);
      setReason(result.reason);
      setAssignment(result.assignment);
      setExpiryDate(result.expiryDate);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to check access');
      setHasAccess(false);
      setReason('denied');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (autoCheck && user && contentId && contentType) {
      // Super admin, admin, and teacher should always have access
      if (user.role === 'superadmin' || user.role === 'admin' || user.role === 'teacher') {
        setHasAccess(true);
        setReason('admin');
        setLoading(false);
        return;
      }
      checkAccess();
    }
  }, [user, contentId, contentType, autoCheck]);

  return {
    hasAccess,
    reason,
    assignment,
    expiryDate,
    loading,
    error,
    checkAccess
  };
}

// Hook for checking feature access
export function useFeatureAccess(feature: string): boolean {
  const { user } = useAuth();
  
  if (!user) return false;
  
  return ContentAccessService.checkFeatureAccess(user.role, feature);
}

// Hook for getting accessible content
export function useAccessibleContent(contentType?: 'exam' | 'video' | 'notes' | 'bundle') {
  const { user } = useAuth();
  const [content, setContent] = useState<{
    exams: any[];
    videos: any[];
    notes: any[];
  }>({
    exams: [],
    videos: [],
    notes: []
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadContent = async () => {
    if (!user) return;

    setLoading(true);
    setError(null);

    try {
      const accessibleContent = await ContentAccessService.getAccessibleContent(
        user.id,
        user.role,
        contentType
      );
      setContent(accessibleContent);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load content');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadContent();
    }
  }, [user, contentType]);

  return {
    content,
    loading,
    error,
    reload: loadContent
  };
}