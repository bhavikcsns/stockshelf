import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import BatchForm from '../components/BatchForm';
import { toFieldErrors } from '../utils/fieldErrors';

export default function BatchCreatePage() {
  const toast = useToast();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [serverErrors, setServerErrors] = useState({});

  useEffect(() => {
    api('/batches/categories')
      .then((res) => setCategories(res.data))
      .catch(() => setCategories([]));
  }, []);

  const handleSubmit = async (payload) => {
    try {
      const { data } = await api('/batches', { method: 'POST', body: payload });
      toast.success(`Received ${data.quantity} × ${data.name}`);
      navigate(`/inventory/${data._id}`);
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
          <Link to="/inventory" className="back-link">
            Inventory
          </Link>
          <h1>Receive new batch</h1>
        </div>
      </header>
      <BatchForm categories={categories} onSubmit={handleSubmit} submitLabel="Save batch" serverErrors={serverErrors} />
    </div>
  );
}
