import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY, WorkspaceRole } from './roles.decorator';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class WorkspaceRolesGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private db: DatabaseService, // Bơm Database vào để query
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // 1. Đọc xem API này yêu cầu những Role nào (lấy từ Decorator)
    const requiredRoles = this.reflector.getAllAndOverride<WorkspaceRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // Nếu API không dán nhãn @Roles, mặc định cho phép qua
    if (!requiredRoles) {
      return true;
    }

    // 2. Lấy Request hiện tại
    const request = context.switchToHttp().getRequest();
    const user = request.user; // Dữ liệu này do AuthGuard nhét vào từ trước

    // 3. Tìm workspace_id (Thường nằm trong URL params hoặc trong Body JSON)
    // Ví dụ URL: DELETE /api/workspaces/:workspaceId
    const workspaceId = request.params.workspaceId || request.body.workspace_id;

    if (!user || !workspaceId) {
      throw new ForbiddenException('Thiếu thông tin định danh hoặc ID Không gian làm việc!');
    }

    // 4. Query xuống PostgreSQL kiểm tra quyền thực tế
    const query = `
      SELECT role 
      FROM workspace_members 
      WHERE user_id = $1 AND workspace_id = $2
    `;
    const result = await this.db.query(query, [user.sub, workspaceId]);
    const userRoleInWorkspace = result.rows[0]?.role;

    // 5. Đối chiếu quyền
    if (!userRoleInWorkspace) {
      throw new ForbiddenException('Bạn không phải là thành viên của Không gian làm việc này!');
    }

    // Kiểm tra xem quyền của user có nằm trong danh sách quyền yêu cầu không
    const hasPermission = requiredRoles.includes(userRoleInWorkspace);

    if (!hasPermission) {
      throw new ForbiddenException(`Quyền hạn của bạn (${userRoleInWorkspace}) không đủ để thực hiện hành động này!`);
    }

    return true; // Cấp phép đi tiếp vào Controller
  }
}