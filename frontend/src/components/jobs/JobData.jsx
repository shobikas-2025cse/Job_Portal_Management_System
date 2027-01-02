import DataView from '../common/DataView';
import { jobService } from '../../services/jobService';

const loadJob = ({ id }, signal) => jobService.getJobById(id, signal);

export default function JobData({ id, params, children }) {
  return (
    <DataView load={id ? loadJob : jobService.getJobs} params={id ? { id } : params} label={id ? 'job' : 'jobs'}>
      {children}
    </DataView>
  );
}
