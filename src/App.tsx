// App: component แม่ เก็บข้อมูลและส่งลงไปให้ลูก
//
// CP1 หน้าจอนิ่ง (ยังไม่มี state)
//   - const items = loadItems();
//   - ใส่ <EquipmentList items={items} />
//   - แสดงบรรทัดสรุป "มีอุปกรณ์ 4 รายการ · ว่าง 2" นับที่ว่างด้วย listAvailable(items)
//
// CP2 ยืม คืน ลบ
//   - เปลี่ยน items เป็น useState<Equipment[]>(loadItems)
//   - เขียน handleBorrow, handleReturn, handleRemove
//     แต่ละตัว: เรียกกฎจาก borrowRules.ts ได้ array ใหม่ → setItems → saveItems
//   - ส่งฟังก์ชันลงไปทาง props: onBorrow, onReturn, onRemove
//
// CP3 ฟอร์มและข้อความ error
//   - เพิ่ม state message แล้วแสดงด้วย <p role="alert"> เมื่อมีข้อความ
//   - เขียน handleAdd ส่งให้ <AddForm> คืน true เมื่อเพิ่มสำเร็จ
//   - ครอบด้วย try/catch คำนวณค่าใหม่ให้เสร็จก่อน แล้วค่อย set
//
// CP4 ชื่อแท็บ และซ่อนฟอร์ม
//   1. useEffect ตั้ง document.title เป็น "ว่าง 2 ชิ้น" ตามจำนวนที่ว่าง
//   2. เพิ่ม state open (เริ่มที่ true) กับปุ่ม "ซ่อนฟอร์ม" / "เปิดฟอร์ม"
//      แล้วแสดงฟอร์มด้วย {open && <AddForm ... />}
//   3. หลังเรียนช่วง F: ย้าย useEffect จากข้อ 1 ไปไว้ที่ src/hooks/useDocumentTitle.ts

// ผู้ยืมของแอปนี้ ลบ // ข้างหน้าเมื่อเริ่ม CP2
// const USER_ID = "ก้อง";



import { useEffect, useState } from "react";

import type { Equipment } from "./types";

import {
  loadItems,
  saveItems
} from "./data/store";

import {
  listAvailable,
  addItem,
  borrowItem,
  returnItem,
  removeItem
} from "./domain/borrowRules";

import { EquipmentList } from "./components/EquipmentList";
import { AddForm } from "./components/AddForm";

// ผู้ยืมของแอปนี้
const USER_ID = "ก้อง";

export default function App() {

  // ==================================
  // CP2: State สำหรับเก็บข้อมูลอุปกรณ์
  // ==================================

  const [items, setItems] = useState<Equipment[]>(loadItems);

  // ==================================
  // CP3: State สำหรับข้อความแจ้งเตือน
  // ==================================

  const [message, setMessage] = useState("");

  // ==================================
  // CP4: State สำหรับซ่อนและแสดงฟอร์ม
  // ==================================

  const [open, setOpen] = useState(true);

  // นับจำนวนอุปกรณ์ที่ว่าง
  const availableCount = listAvailable(items).length;

  // ==================================
  // CP2: ยืมอุปกรณ์
  // ==================================

  function handleBorrow(id: number) {
    try {
      const nextItems = borrowItem(items, id, USER_ID);

      setItems(nextItems);
      saveItems(nextItems);

      setMessage("");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "เกิดข้อผิดพลาด"
      );
    }
  }

  // ==================================
  // CP2: คืนอุปกรณ์
  // ==================================

  function handleReturn(id: number) {
    try {
      const nextItems = returnItem(items, id);

      setItems(nextItems);
      saveItems(nextItems);

      setMessage("");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "เกิดข้อผิดพลาด"
      );
    }
  }

  // ==================================
  // CP2: ลบอุปกรณ์
  // ==================================

  function handleRemove(id: number) {
    try {
      const nextItems = removeItem(items, id);

      setItems(nextItems);
      saveItems(nextItems);

      setMessage("");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "เกิดข้อผิดพลาด"
      );
    }
  }

  // ==================================
  // CP3: เพิ่มอุปกรณ์
  // ==================================

  function handleAdd(name: string): boolean {
    try {
      const nextItems = addItem(items, name);

      setItems(nextItems);
      saveItems(nextItems);

      setMessage("");

      return true;
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "เกิดข้อผิดพลาด"
      );

      return false;
    }
  }

  // ==================================
  // CP4: เปลี่ยนชื่อแท็บ Browser
  // ==================================

  useEffect(() => {
    document.title = `ว่าง ${availableCount} ชิ้น`;
  }, [availableCount]);

  // ==================================
  // แสดงผลหน้าจอ
  // ==================================

  return (
    <main>
      <h1>ระบบยืม-คืนอุปกรณ์</h1>

      {/* สรุปจำนวนอุปกรณ์ */}
      <p>
        มีอุปกรณ์ {items.length} รายการ · ว่าง {availableCount}
      </p>

      {/* CP3: แสดงข้อความแจ้งเตือน */}
      {message && (
        <p role="alert">
          {message}
        </p>
      )}

      {/* CP4: ปุ่มซ่อนและเปิดฟอร์ม */}
      <button onClick={() => setOpen(!open)}>
        {open ? "ซ่อนฟอร์ม" : "เปิดฟอร์ม"}
      </button>

      {/* CP3 + CP4: แสดงฟอร์มเมื่อ open เป็น true */}
      {open && (
        <AddForm onAdd={handleAdd} />
      )}

      {/* CP2: ส่งข้อมูลและฟังก์ชันไปให้ EquipmentList */}
      <EquipmentList
        items={items}
        onBorrow={handleBorrow}
        onReturn={handleReturn}
        onRemove={handleRemove}
      />

    </main>
  );
}
