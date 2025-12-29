import { TaskStatus } from '../../../shared/constants';

export interface Task {
	id: string;
	title: string;
	description: string;
	status: TaskStatus;
}
