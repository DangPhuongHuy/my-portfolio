'use client';

import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { EducationItem, SocialLinkItem } from '@/types/database';

export function EducationRepeater({
  items,
  onChange,
}: {
  items: EducationItem[];
  onChange: (next: EducationItem[]) => void;
}) {
  function addItem() {
    onChange([
      ...items,
      {
        school: '',
        degree: '',
        field: '',
        start_year: '',
        end_year: '',
        description: '',
      },
    ]);
  }

  function updateItem(index: number, patch: Partial<EducationItem>) {
    onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  function removeItem(index: number) {
    onChange(items.filter((_, i) => i !== index));
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Mốc Học vấn (Timeline)</h3>
          <p className="text-xs text-muted-foreground">
            Lưu trữ dạng JSONB và hiển thị theo dòng thời gian trên Trang chủ.
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={addItem}>
          <Plus className="h-3.5 w-3.5" />
          Thêm mốc học vấn
        </Button>
      </div>

      {items.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
          Chưa có mốc học vấn nào. Nhấn &ldquo;Thêm mốc học vấn&rdquo; để bắt đầu.
        </p>
      ) : (
        <div className="space-y-3">
          {items.map((edu, idx) => (
            <div
              key={idx}
              className="space-y-3 rounded-xl border border-border bg-muted/20 p-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Mốc #{idx + 1}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeItem(idx)}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Xóa
                </Button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium">Trường / Tổ chức *</label>
                  <Input
                    value={edu.school}
                    onChange={(e) => updateItem(idx, { school: e.target.value })}
                    placeholder="VD: Đại học Bách Khoa"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Bằng cấp / Hệ *</label>
                  <Input
                    value={edu.degree}
                    onChange={(e) => updateItem(idx, { degree: e.target.value })}
                    placeholder="VD: Kỹ sư / Cử nhân"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Chuyên ngành</label>
                  <Input
                    value={edu.field || ''}
                    onChange={(e) => updateItem(idx, { field: e.target.value })}
                    placeholder="VD: Khoa học Máy tính"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium">Năm bắt đầu *</label>
                    <Input
                      value={edu.start_year}
                      onChange={(e) => updateItem(idx, { start_year: e.target.value })}
                      placeholder="2021"
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium">Năm kết thúc</label>
                    <Input
                      value={edu.end_year || ''}
                      onChange={(e) => updateItem(idx, { end_year: e.target.value })}
                      placeholder="2025 (hoặc trống)"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">Mô tả thêm</label>
                <textarea
                  rows={2}
                  value={edu.description || ''}
                  onChange={(e) => updateItem(idx, { description: e.target.value })}
                  placeholder="Thành tích, GPA, đồ án tiêu biểu..."
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function SocialLinksRepeater({
  items,
  onChange,
}: {
  items: SocialLinkItem[];
  onChange: (next: SocialLinkItem[]) => void;
}) {
  function addLink() {
    onChange([...items, { platform: '', label: '', url: '' }]);
  }

  function updateLink(index: number, patch: Partial<SocialLinkItem>) {
    onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  function removeLink(index: number) {
    onChange(items.filter((_, i) => i !== index));
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Liên kết Mạng xã hội & Hồ sơ</h3>
          <p className="text-xs text-muted-foreground">
            Chỉ chấp nhận URL bắt đầu bằng http:// hoặc https://.
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={addLink}>
          <Plus className="h-3.5 w-3.5" />
          Thêm liên kết
        </Button>
      </div>

      {items.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
          Chưa có liên kết mạng xã hội nào.
        </p>
      ) : (
        <div className="space-y-2.5">
          {items.map((link, idx) => (
            <div
              key={idx}
              className="grid gap-2.5 rounded-xl border border-border bg-muted/20 p-3 sm:grid-cols-[1fr_1fr_1.6fr_auto]"
            >
              <Input
                value={link.platform}
                onChange={(e) => updateLink(idx, { platform: e.target.value })}
                placeholder="Nền tảng (GitHub, LinkedIn...)"
                required
              />
              <Input
                value={link.label || ''}
                onChange={(e) => updateLink(idx, { label: e.target.value })}
                placeholder="Nhãn hiển thị (tùy chọn)"
              />
              <Input
                type="url"
                value={link.url}
                onChange={(e) => updateLink(idx, { url: e.target.value })}
                placeholder="https://github.com/username"
                required
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => removeLink(idx)}
                className="text-destructive hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
