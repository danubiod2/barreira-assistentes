"""
API endpoints for Background Tasks management.
"""
from fastapi import APIRouter, HTTPException
from typing import Dict, Any
from app.core.tasks import task_manager, send_email_task, generate_report_task
from pydantic import BaseModel

router = APIRouter()


class EmailTaskRequest(BaseModel):
    """Request schema for email task."""
    to: str
    subject: str
    body: str


class ReportTaskRequest(BaseModel):
    """Request schema for report task."""
    report_type: str
    params: Dict[str, Any] = {}


@router.post("/email")
def create_email_task(request: EmailTaskRequest):
    """
    Create a background task to send an email.
    
    Returns task_id to track the task status.
    """
    try:
        task_id = task_manager.create_task(
            send_email_task,
            request.to,
            request.subject,
            request.body
        )
        return {
            "task_id": task_id,
            "status": "created",
            "message": "Email task created successfully"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/report")
def create_report_task(request: ReportTaskRequest):
    """
    Create a background task to generate a report.
    
    Returns task_id to track the task status.
    """
    try:
        task_id = task_manager.create_task(
            generate_report_task,
            request.report_type,
            request.params
        )
        return {
            "task_id": task_id,
            "status": "created",
            "message": "Report generation task created successfully"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{task_id}")
def get_task_status(task_id: str):
    """
    Get the status of a background task.
    
    Returns task status, result, and timing information.
    """
    try:
        status = task_manager.get_task_status(task_id)
        if "error" in status:
            raise HTTPException(status_code=404, detail=status["error"])
        return status
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/")
def list_all_tasks():
    """
    List all background tasks.
    
    Returns all tasks with their current status.
    """
    try:
        return {
            "tasks": task_manager.get_all_tasks(),
            "total": len(task_manager.tasks)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/{task_id}")
def cancel_task(task_id: str):
    """
    Cancel a pending or running task.
    """
    try:
        success = task_manager.cancel_task(task_id)
        if not success:
            raise HTTPException(
                status_code=400,
                detail="Task cannot be cancelled (not found or already completed)"
            )
        return {"status": "cancelled", "task_id": task_id}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/cleanup")
def cleanup_old_tasks(max_age_hours: int = 24):
    """
    Clean up completed tasks older than specified hours.
    """
    try:
        removed = task_manager.cleanup_completed_tasks(max_age_hours)
        return {
            "status": "success",
            "removed_tasks": removed,
            "message": f"Cleaned up {removed} old tasks"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
