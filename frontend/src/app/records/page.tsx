import RecordList from './components/RecordList';

/**
 * Records List Page
 *
 * Main entry point for viewing pending records.
 * Shows all records with filtering and navigation to detail view.
 */
export default function RecordsPage() {
  return (
    <main className="min-h-screen bg-gray-50">
      <RecordList />
    </main>
  );
}
