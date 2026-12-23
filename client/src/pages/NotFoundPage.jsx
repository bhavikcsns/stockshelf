import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';

export default function NotFoundPage() {
  return (
    <div className="page">
      <EmptyState
        title="This page isn't on the shelf"
        action={
          <Link to="/" className="btn btn-primary">
            Go to today's view
          </Link>
        }
      >
        The link may be old, or the batch may have been deleted.
      </EmptyState>
    </div>
  );
}
