import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import BatchForm from '../components/BatchForm';
import Spinner from '../components/Spinner';
import ErrorBox from '../components/ErrorBox';
import { toFieldErrors } from '../utils/fieldErrors';

export default function BatchEditPage() {
  const { id } = useParams();
  const toast = useToast();
  const navigate = useNavigate();
  const [batch, setBatch] = useState(null);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [serverErrors, setServerErrors] = useState({});

  useEffect(() => {
    let cancelled = false; // ignore the response if the user has already left this page
    Promise.all([api(`/batches/${id}`), api('/batches/categories')])
      .then(([batchRes, catRes]) => {
        if (cancelled) return;
        setBatch(batchRes.data.batch);
        setCategories(catRes.data);
      })
      .catch((err) => !cancelled && setError(err.message));
    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleSubmit = async (payload) => {
    try {
      const { data } = await api(`/batches/${id}`, { method: 'PUT', body: payload });
      toast.success(`Saved changes to ${data.name}`);
      navigate(`/inventory/${id}`);
    } catch (err) {
      const fieldErrors = toFieldErrors(err);
      if (err.status === 409) fieldErrors.batchCode = 'This SKU already has a batch with this code';
      setServerErrors(fieldErrors);
      if (!Object.keys(fieldErrors).length) toast.error(err.message);
    }
  };

  return (
    <div className="page page-narrow">
      <header className="page-head">
        <div>
          <Link to={`/inventory/${id}`} className="back-link">
            Back to batch
          </Link>
          <h1>Edit batch</h1>
        </div>
      </header>
      <ErrorBox message={error} />
      {!batch && !error ? <Spinner label="Loading batch" /> : null}
      {batch ? (
        <BatchForm initial={batch} categories={categories} onSubmit={handleSubmit} submitLabel="Save changes" serverErrors={serverErrors} />
      ) : null}
    </div>
  );
}
