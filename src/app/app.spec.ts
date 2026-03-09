import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('✅ ทดสอบหน้าเว็บระบบพนักงาน (Frontend Component)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App, HttpClientTestingModule],
    }).compileComponents();
  });

  it('1. ควรจะสร้างหน้าเว็บ Component ได้สำเร็จ', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('2. ควรมีตัวแปร employees เป็น Array ว่างตอนเริ่มต้น', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app.employees).toEqual([]);
  });

  it('3. ควรมีตัวแปร formSubmitted เป็น false ตอนเริ่มต้น (ยังไม่ได้กดบันทึก)', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    // 🌟 จุดที่แก้: เปลี่ยนจาก .toBeFalse() เป็น .toBe(false) ครับ
    expect(app.formSubmitted).toBe(false);
  });
});
