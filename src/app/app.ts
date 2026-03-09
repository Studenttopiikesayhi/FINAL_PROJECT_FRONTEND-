import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App implements OnInit {
  employees: any[] = [];
  displayEmployees: any[] = [];

  newEmployee = { name: '', position: '', salary: null as number | null };
  isEditing = false;
  editingId: number | null = null;
  formSubmitted = false;

  searchTerm: string = '';
  sortOrder: 'none' | 'desc' | 'asc' = 'none';

  toast = { show: false, message: '', type: 'success' };
  showDeleteModal = false;
  employeeToDelete: any = null;

  private apiUrl = 'http://localhost:3000/api/employees';

  constructor(private http: HttpClient, private cdr: ChangeDetectorRef) {}

  ngOnInit() { this.loadEmployees(); }

  get totalEmployees() { return this.employees.length; }
  get totalSalary() { return this.employees.reduce((sum, emp) => sum + Number(emp.salary || 0), 0); }
  get averageSalary() { return this.totalEmployees ? (this.totalSalary / this.totalEmployees) : 0; }

  get isDuplicateName() {
    if (!this.newEmployee.name || !this.newEmployee.name.trim()) return false;

    return this.employees.some(emp => {
      const existingName = emp.name || '';
      const currentName = this.newEmployee.name || '';
      return existingName.trim().toLowerCase() === currentName.trim().toLowerCase() && emp.id !== this.editingId;
    });
  }

  applyFilters() {
    // 🛡️ [แก้บั๊กจอมึน]: โคลน Array ใหม่เสมอ เพื่อบังคับให้ Angular วาดตารางใหม่ 100%
    let result = [...this.employees];

    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase().trim();
      result = result.filter(emp => {
        const name = emp.name || '';
        const position = emp.position || '';
        return name.toLowerCase().includes(term) || position.toLowerCase().includes(term);
      });
    }

    if (this.sortOrder === 'desc') {
      result.sort((a, b) => (b.salary || 0) - (a.salary || 0));
    } else if (this.sortOrder === 'asc') {
      result.sort((a, b) => (a.salary || 0) - (b.salary || 0));
    }

    this.displayEmployees = result;
    this.cdr.detectChanges(); // ⚡ สั่งให้หน้าจอรีเฟรชตาราง "ทันที"
  }

  onSearchChange() { this.applyFilters(); }

  toggleSort() {
    if (this.sortOrder === 'none') this.sortOrder = 'desc';
    else if (this.sortOrder === 'desc') this.sortOrder = 'asc';
    else this.sortOrder = 'none';
    this.applyFilters();
  }

  showNotification(message: string, type: 'success' | 'error' = 'success') {
    this.toast = { show: true, message, type };
    this.cdr.detectChanges(); // ⚡ บังคับให้ Pop-up มุมขวาล่าง "เด้งขึ้นมาทันที" ไม่ต้องรอรอบ!

    setTimeout(() => {
      this.toast.show = false;
      this.cdr.detectChanges(); // ⚡ บังคับให้ Pop-up "หายไปทันที" เมื่อครบ 3 วินาที
    }, 3000);
  }

  loadEmployees() {
    const noCacheUrl = `${this.apiUrl}?t=${new Date().getTime()}`;
    this.http.get<any[]>(noCacheUrl).subscribe({
      next: (data) => {
        this.employees = data;
        this.applyFilters();
      },
      error: (err) => {
        console.error('❌ ดึงข้อมูลไม่สำเร็จ:', err);
        this.showNotification('❌ เชื่อมต่อฐานข้อมูลไม่สำเร็จ', 'error');
      }
    });
  }

  saveEmployee() {
    this.formSubmitted = true;
    this.cdr.detectChanges(); // ⚡ [แก้บั๊กหน่วง]: ถ้าลืมกรอกข้อมูล สั่งให้ "กรอบแดงเด้งเตือนทันที" ไม่ต้องรอ!

    if (!this.newEmployee.name?.trim() || !this.newEmployee.position || !this.newEmployee.salary || this.newEmployee.salary <= 0) return;

    if (this.isDuplicateName) {
      this.showNotification('⚠️ ไม่สามารถบันทึกได้ เนื่องจากชื่อนี้มีในระบบแล้ว!', 'error');
      return;
    }

    const payload = {
      name: this.newEmployee.name.trim(),
      position: this.newEmployee.position,
      salary: this.newEmployee.salary
    };

    if (this.isEditing && this.editingId) {
      this.http.put(`${this.apiUrl}/${this.editingId}`, payload).subscribe({
        next: () => {
          this.searchTerm = '';
          this.resetForm();
          this.loadEmployees(); // โหลดเสร็จมันจะวาดตารางทันทีด้วย applyFilters
          this.showNotification('✨ อัปเดตข้อมูลพนักงานสำเร็จ!');
        },
        error: () => { this.showNotification('❌ เกิดข้อผิดพลาดในการอัปเดต!', 'error'); }
      });
    } else {
      this.http.post(this.apiUrl, payload).subscribe({
        next: () => {
          this.searchTerm = '';
          this.resetForm();
          this.loadEmployees();
          this.showNotification('🎉 เพิ่มพนักงานใหม่สำเร็จ!');
        },
        error: () => { this.showNotification('❌ เกิดข้อผิดพลาดในการเพิ่มข้อมูล!', 'error'); }
      });
    }
  }

  editEmployee(emp: any) {
    this.isEditing = true;
    this.editingId = emp.id;
    this.newEmployee = { name: emp.name, position: emp.position, salary: emp.salary };
    this.formSubmitted = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    this.cdr.detectChanges(); // ⚡ สั่งให้ข้อมูลวิ่งเข้าไปในช่องกรอก "ทันที"
  }

  openDeleteConfirm(emp: any) {
    this.employeeToDelete = emp;
    this.showDeleteModal = true;
    this.cdr.detectChanges(); // ⚡ บังคับหน้าต่าง Pop-up ยืนยันการลบให้ "เด้งกลางจอทันที"
  }

  cancelDelete() {
    this.showDeleteModal = false;
    this.employeeToDelete = null;
    this.cdr.detectChanges(); // ⚡ บังคับหน้าต่าง Pop-up ให้ "ปิดหายไปทันที"
  }

  confirmDelete() {
    if (!this.employeeToDelete) return;
    this.http.delete(`${this.apiUrl}/${this.employeeToDelete.id}`).subscribe({
      next: () => {
        this.showNotification(`🗑️ ลบข้อมูล ${this.employeeToDelete.name} สำเร็จแล้ว`);
        this.cancelDelete();
        this.loadEmployees();
      },
      error: (err) => {
        console.error('❌ ลบข้อมูลไม่สำเร็จ:', err);
        this.showNotification('❌ ลบข้อมูลไม่สำเร็จ!', 'error');
        this.cancelDelete();
      }
    });
  }

  resetForm() {
    this.isEditing = false;
    this.editingId = null;
    this.newEmployee = { name: '', position: '', salary: null };
    this.formSubmitted = false;
    this.cdr.detectChanges(); // ⚡ สั่งล้างข้อมูลในช่องกรอกให้กลับมาว่างเปล่า "ทันที"
  }
}
