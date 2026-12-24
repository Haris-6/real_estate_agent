import { RecordDetail } from '../components/RecordDetail';

interface RecordDetailPageProps {
  params: {
    id: string;
  };
}

/**
 * Record Detail Page
 *
 * Shows full record details with approval workflow.
 * Dynamic route for viewing individual records by ID.
 */
export default function RecordDetailPage({ params }: RecordDetailPageProps) {
  return (
    <main className="min-h-screen bg-gray-50">
      <RecordDetail recordId={params.id} />
    </main>
  );
}
