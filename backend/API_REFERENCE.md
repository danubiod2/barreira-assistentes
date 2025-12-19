# API Endpoints Reference

## Complete List of Implemented Endpoints

### Authentication
- `POST /api/v1/auth/login` - Login
- `POST /api/v1/auth/register` - Register (existing)
- `GET /api/v1/auth/me` - Get current user (existing)

---

### Clients (6 endpoints)
- `GET /api/v1/clients` - List clients
  - Query params: `skip`, `limit`, `status`, `tipo`, `sort_by`, `sort_desc`
- `POST /api/v1/clients` - Create client
- `GET /api/v1/clients/{id}` - Get client by ID
- `PUT /api/v1/clients/{id}` - Update client
- `DELETE /api/v1/clients/{id}` - Delete client
- `GET /api/v1/clients/count/total` - Count clients
  - Query params: `status`, `tipo`

---

### Lembretes (7 endpoints)
- `GET /api/v1/lembretes` - List lembretes
  - Query params: `skip`, `limit`, `status`, `urgencia`, `cliente_id`, `sort_by`, `sort_desc`
- `POST /api/v1/lembretes` - Create lembrete
- `GET /api/v1/lembretes/{id}` - Get lembrete by ID
- `PUT /api/v1/lembretes/{id}` - Update lembrete
- `DELETE /api/v1/lembretes/{id}` - Delete lembrete
- `PATCH /api/v1/lembretes/{id}/complete` - Mark as complete
- `GET /api/v1/lembretes/upcoming` - Get upcoming lembretes
  - Query params: `days` (default: 7)

---

### Flows (8 endpoints)
- `GET /api/v1/flows` - List flows
  - Query params: `skip`, `limit`, `status`, `created_by`, `sort_by`, `sort_desc`
- `POST /api/v1/flows` - Create flow
- `GET /api/v1/flows/{id}` - Get flow by ID
- `PUT /api/v1/flows/{id}` - Update flow
- `DELETE /api/v1/flows/{id}` - Delete flow
- `POST /api/v1/flows/{id}/execute` - Execute flow
- `GET /api/v1/flows/{id}/analytics` - Get flow analytics
- `POST /api/v1/flows/{id}/duplicate` - Duplicate flow
  - Query params: `new_name`

---

### Conversations (11 endpoints)
- `GET /api/v1/conversations` - List conversations
  - Query params: `skip`, `limit`, `status`, `assigned_to_id`, `department`, `sort_by`, `sort_desc`
- `POST /api/v1/conversations` - Create conversation
- `GET /api/v1/conversations/{id}` - Get conversation by ID
- `PUT /api/v1/conversations/{id}` - Update conversation
- `GET /api/v1/conversations/{id}/messages` - Get messages
  - Query params: `skip`, `limit`
- `POST /api/v1/conversations/{id}/messages` - Send message
- `POST /api/v1/conversations/{id}/assign` - Assign to user
- `POST /api/v1/conversations/{id}/transfer` - Transfer conversation
- `POST /api/v1/conversations/{id}/close` - Close conversation
- `PATCH /api/v1/conversations/{id}/read` - Mark as read

---

### Dashboard (4 endpoints)
- `GET /api/v1/dashboard/stats` - Get general statistics
- `GET /api/v1/dashboard/charts/queue-consumption` - Queue consumption chart
- `GET /api/v1/dashboard/charts/contacts-by-day` - Contacts by day chart
- `GET /api/v1/dashboard/charts/contacts-by-hour` - Contacts by hour chart

---

### Departments (5 endpoints)
- `GET /api/v1/departments` - List departments
  - Query params: `skip`, `limit`, `is_active`, `sort_by`, `sort_desc`
- `POST /api/v1/departments` - Create department
- `GET /api/v1/departments/{id}` - Get department by ID
- `PUT /api/v1/departments/{id}` - Update department
- `DELETE /api/v1/departments/{id}` - Delete department

---

### Knowledge (6 endpoints)
- `GET /api/v1/knowledge` - List articles
  - Query params: `skip`, `limit`, `category`, `is_published`, `sort_by`, `sort_desc`
- `GET /api/v1/knowledge/search` - Search articles
  - Query params: `q`, `category`, `tags`
- `POST /api/v1/knowledge` - Create article
- `GET /api/v1/knowledge/{id}` - Get article (increments views)
- `PUT /api/v1/knowledge/{id}` - Update article
- `DELETE /api/v1/knowledge/{id}` - Delete article

---

### Users (8 endpoints)
- `GET /api/v1/users` - List users
  - Query params: `skip`, `limit`, `role`, `is_active`, `sort_by`, `sort_desc`
- `POST /api/v1/users` - Create user
- `GET /api/v1/users/{id}` - Get user by ID
- `PUT /api/v1/users/{id}` - Update user
- `DELETE /api/v1/users/{id}` - Delete user
- `PATCH /api/v1/users/{id}/password` - Change password
- `PATCH /api/v1/users/{id}/reset-password` - Reset password (admin)
- `PATCH /api/v1/users/{id}/status` - Toggle user status

---

### WhatsApp (existing)
- `POST /api/v1/whatsapp/send` - Send message
- `POST /api/v1/whatsapp/webhook` - Webhook handler
- `GET /api/v1/whatsapp/status` - Connection status

---

### Settings (existing)
- `GET /api/v1/settings/ai` - Get AI settings
- `PUT /api/v1/settings/ai` - Update AI settings
- `GET /api/v1/settings/whatsapp` - Get WhatsApp settings
- `PUT /api/v1/settings/whatsapp` - Update WhatsApp settings

---

## Total: 49+ Endpoints Implemented

### Response Formats

All endpoints return JSON with consistent structure:

**Success Response:**
```json
{
  "id": "uuid",
  "field1": "value1",
  "created_at": "2025-12-19T10:00:00",
  "updated_at": "2025-12-19T10:00:00"
}
```

**Error Response:**
```json
{
  "detail": "Error message"
}
```

**List Response:**
```json
[
  { "id": "1", "name": "Item 1" },
  { "id": "2", "name": "Item 2" }
]
```

### Common Query Parameters

- `skip`: Number of records to skip (pagination)
- `limit`: Maximum records to return (default: 100, max: 1000)
- `sort_by`: Field to sort by
- `sort_desc`: Sort descending (true/false)

### HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `404` - Not Found
- `409` - Conflict (duplicate)
- `422` - Validation Error
- `500` - Server Error
