import { Spinner } from '@tomato/ui';

export default function DepartmentLoading() {
  return (
    <div className="flex h-full min-h-[50vh] items-center justify-center">
      <Spinner />
    </div>
  );
}
