"""
Background task management system.
"""
import asyncio
import logging
from typing import Callable, Any, Dict, List
from datetime import datetime
from enum import Enum
import uuid

logger = logging.getLogger(__name__)


class TaskStatus(str, Enum):
    """Task status enumeration."""
    PENDING = "pending"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"


class BackgroundTask:
    """Represents a background task."""
    
    def __init__(self, task_id: str, func: Callable, *args, **kwargs):
        self.task_id = task_id
        self.func = func
        self.args = args
        self.kwargs = kwargs
        self.status = TaskStatus.PENDING
        self.result = None
        self.error = None
        self.created_at = datetime.utcnow()
        self.started_at = None
        self.completed_at = None
    
    async def execute(self):
        """Execute the task."""
        try:
            self.status = TaskStatus.RUNNING
            self.started_at = datetime.utcnow()
            
            # Execute function
            if asyncio.iscoroutinefunction(self.func):
                self.result = await self.func(*self.args, **self.kwargs)
            else:
                self.result = self.func(*self.args, **self.kwargs)
            
            self.status = TaskStatus.COMPLETED
            self.completed_at = datetime.utcnow()
            logger.info(f"Task {self.task_id} completed successfully")
            
        except Exception as e:
            self.status = TaskStatus.FAILED
            self.error = str(e)
            self.completed_at = datetime.utcnow()
            logger.error(f"Task {self.task_id} failed: {str(e)}")
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert task to dictionary."""
        return {
            "task_id": self.task_id,
            "status": self.status.value,
            "result": self.result,
            "error": self.error,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "started_at": self.started_at.isoformat() if self.started_at else None,
            "completed_at": self.completed_at.isoformat() if self.completed_at else None,
        }


class TaskManager:
    """Manager for background tasks."""
    
    def __init__(self):
        self.tasks: Dict[str, BackgroundTask] = {}
        self.running_tasks: List[asyncio.Task] = []
    
    def create_task(self, func: Callable, *args, **kwargs) -> str:
        """Create a new background task."""
        task_id = str(uuid.uuid4())
        task = BackgroundTask(task_id, func, *args, **kwargs)
        self.tasks[task_id] = task
        
        # Schedule task execution
        asyncio_task = asyncio.create_task(task.execute())
        self.running_tasks.append(asyncio_task)
        
        logger.info(f"Created background task: {task_id}")
        return task_id
    
    def get_task(self, task_id: str) -> BackgroundTask:
        """Get task by ID."""
        return self.tasks.get(task_id)
    
    def get_task_status(self, task_id: str) -> Dict[str, Any]:
        """Get task status."""
        task = self.get_task(task_id)
        if not task:
            return {"error": "Task not found"}
        return task.to_dict()
    
    def cancel_task(self, task_id: str) -> bool:
        """Cancel a pending or running task."""
        task = self.get_task(task_id)
        if not task:
            return False
        
        if task.status in [TaskStatus.PENDING, TaskStatus.RUNNING]:
            task.status = TaskStatus.CANCELLED
            task.completed_at = datetime.utcnow()
            return True
        
        return False
    
    def get_all_tasks(self) -> List[Dict[str, Any]]:
        """Get all tasks."""
        return [task.to_dict() for task in self.tasks.values()]
    
    def cleanup_completed_tasks(self, max_age_hours: int = 24):
        """Remove completed tasks older than max_age_hours."""
        now = datetime.utcnow()
        to_remove = []
        
        for task_id, task in self.tasks.items():
            if task.status in [TaskStatus.COMPLETED, TaskStatus.FAILED, TaskStatus.CANCELLED]:
                if task.completed_at:
                    age_hours = (now - task.completed_at).total_seconds() / 3600
                    if age_hours > max_age_hours:
                        to_remove.append(task_id)
        
        for task_id in to_remove:
            del self.tasks[task_id]
        
        logger.info(f"Cleaned up {len(to_remove)} old tasks")
        return len(to_remove)


# Global task manager instance
task_manager = TaskManager()


# Example background tasks
async def send_email_task(to: str, subject: str, body: str):
    """Example: Send email in background."""
    logger.info(f"Sending email to {to}: {subject}")
    await asyncio.sleep(2)  # Simulate email sending
    return {"status": "sent", "to": to}


async def generate_report_task(report_type: str, params: Dict[str, Any]):
    """Example: Generate report in background."""
    logger.info(f"Generating {report_type} report")
    await asyncio.sleep(5)  # Simulate report generation
    return {"status": "generated", "type": report_type, "url": "/reports/123.pdf"}


async def process_bulk_import_task(file_path: str):
    """Example: Process bulk import in background."""
    logger.info(f"Processing bulk import from {file_path}")
    await asyncio.sleep(10)  # Simulate processing
    return {"status": "completed", "records_imported": 100}
