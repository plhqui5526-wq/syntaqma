import { useSearchParams } from 'react-router-dom';
import { AdministrationWorkspace } from '../administration/AdministrationWorkspace';
import { AssignmentWorkspace } from './AssignmentWorkspace';

export function AdministrationHub() {
  const [params] = useSearchParams();
  return params.get('manage') === 'jobs' ? (
    <AssignmentWorkspace navigationInSidebar />
  ) : (
    <AdministrationWorkspace />
  );
}
