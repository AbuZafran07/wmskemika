export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      attachments: {
        Row: {
          file_key: string
          file_name: string | null
          file_size: number | null
          id: string
          mime_type: string | null
          module_name: string
          ref_id: string
          ref_table: string
          uploaded_at: string | null
          uploaded_by: string | null
          url: string
        }
        ComputedFields: never
        Insert: {
          file_key: string
          file_name?: string | null
          file_size?: number | null
          id?: string
          mime_type?: string | null
          module_name: string
          ref_id: string
          ref_table: string
          uploaded_at?: string | null
          uploaded_by?: string | null
          url: string
        }
        Update: {
          file_key?: string
          file_name?: string | null
          file_size?: number | null
          id?: string
          mime_type?: string | null
          module_name?: string
          ref_id?: string
          ref_table?: string
          uploaded_at?: string | null
          uploaded_by?: string | null
          url?: string
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          created_at: string | null
          id: string
          ip_address: string | null
          module: string
          new_data: Json | null
          old_data: Json | null
          ref_id: string | null
          ref_no: string | null
          ref_table: string | null
          user_agent: string | null
          user_email: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string | null
          id?: string
          ip_address?: string | null
          module: string
          new_data?: Json | null
          old_data?: Json | null
          ref_id?: string | null
          ref_no?: string | null
          ref_table?: string | null
          user_agent?: string | null
          user_email?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string | null
          id?: string
          ip_address?: string | null
          module?: string
          new_data?: Json | null
          old_data?: Json | null
          ref_id?: string | null
          ref_no?: string | null
          ref_table?: string | null
          user_agent?: string | null
          user_email?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      calibration_card_labels: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          label_id: string
          sales_order_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          label_id: string
          sales_order_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          label_id?: string
          sales_order_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "calibration_card_labels_label_id_fkey"
            columns: ["label_id"]
            isOneToOne: false
            referencedRelation: "calibration_labels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calibration_card_labels_sales_order_id_fkey"
            columns: ["sales_order_id"]
            isOneToOne: false
            referencedRelation: "sales_order_headers"
            referencedColumns: ["id"]
          },
        ]
      }
      calibration_document_logs: {
        Row: {
          created_at: string
          document_number: string | null
          document_type: string
          file_url: string | null
          generated_by: string | null
          generated_by_email: string | null
          id: string
          sales_order_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          document_number?: string | null
          document_type: string
          file_url?: string | null
          generated_by?: string | null
          generated_by_email?: string | null
          id?: string
          sales_order_id: string
        }
        Update: {
          created_at?: string
          document_number?: string | null
          document_type?: string
          file_url?: string | null
          generated_by?: string | null
          generated_by_email?: string | null
          id?: string
          sales_order_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "calibration_document_logs_sales_order_id_fkey"
            columns: ["sales_order_id"]
            isOneToOne: false
            referencedRelation: "sales_order_headers"
            referencedColumns: ["id"]
          },
        ]
      }
      calibration_items: {
        Row: {
          brand_model: string | null
          calibration_method: string | null
          certificate_issued_at: string | null
          certificate_number: string | null
          condition_notes: string | null
          created_at: string
          feasibility_notes: string | null
          feasibility_status: string
          id: string
          instrument_name: string
          item_number: number
          measurement_range: string | null
          received_date: string | null
          sales_order_id: string
          serial_number: string | null
          sla_working_days: number
          unit_price: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          brand_model?: string | null
          calibration_method?: string | null
          certificate_issued_at?: string | null
          certificate_number?: string | null
          condition_notes?: string | null
          created_at?: string
          feasibility_notes?: string | null
          feasibility_status?: string
          id?: string
          instrument_name: string
          item_number: number
          measurement_range?: string | null
          received_date?: string | null
          sales_order_id: string
          serial_number?: string | null
          sla_working_days?: number
          unit_price?: number
          updated_at?: string
        }
        Update: {
          brand_model?: string | null
          calibration_method?: string | null
          certificate_issued_at?: string | null
          certificate_number?: string | null
          condition_notes?: string | null
          created_at?: string
          feasibility_notes?: string | null
          feasibility_status?: string
          id?: string
          instrument_name?: string
          item_number?: number
          measurement_range?: string | null
          received_date?: string | null
          sales_order_id?: string
          serial_number?: string | null
          sla_working_days?: number
          unit_price?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "calibration_items_sales_order_id_fkey"
            columns: ["sales_order_id"]
            isOneToOne: false
            referencedRelation: "sales_order_headers"
            referencedColumns: ["id"]
          },
        ]
      }
      calibration_labels: {
        Row: {
          color: string
          created_at: string
          created_by: string | null
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
        }
        Update: {
          color?: string
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      calibration_spare_parts: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          instrument_id: string
          issued_stock_out_id: string | null
          notes: string | null
          product_id: string
          qty_used: number
          unit_price: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          instrument_id: string
          issued_stock_out_id?: string | null
          notes?: string | null
          product_id: string
          qty_used?: number
          unit_price?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          instrument_id?: string
          issued_stock_out_id?: string | null
          notes?: string | null
          product_id?: string
          qty_used?: number
          unit_price?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "calibration_spare_parts_instrument_id_fkey"
            columns: ["instrument_id"]
            isOneToOne: false
            referencedRelation: "sales_order_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calibration_spare_parts_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      calibration_tracker_checklists: {
        Row: {
          checked_at: string | null
          checked_by: string | null
          checklist_key: string
          created_at: string
          id: string
          is_checked: boolean
          sales_order_id: string
        }
        ComputedFields: never
        Insert: {
          checked_at?: string | null
          checked_by?: string | null
          checklist_key: string
          created_at?: string
          id?: string
          is_checked?: boolean
          sales_order_id: string
        }
        Update: {
          checked_at?: string | null
          checked_by?: string | null
          checklist_key?: string
          created_at?: string
          id?: string
          is_checked?: boolean
          sales_order_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "calibration_tracker_checklists_sales_order_fk"
            columns: ["sales_order_id"]
            isOneToOne: false
            referencedRelation: "sales_order_headers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calibration_tracker_checklists_sales_order_id_fkey"
            columns: ["sales_order_id"]
            isOneToOne: false
            referencedRelation: "sales_order_headers"
            referencedColumns: ["id"]
          },
        ]
      }
      calibration_tracker_comments: {
        Row: {
          created_at: string
          id: string
          message: string
          sales_order_id: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message: string
          sales_order_id: string
          type?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          sales_order_id?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "calibration_tracker_comments_sales_order_fk"
            columns: ["sales_order_id"]
            isOneToOne: false
            referencedRelation: "sales_order_headers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calibration_tracker_comments_sales_order_id_fkey"
            columns: ["sales_order_id"]
            isOneToOne: false
            referencedRelation: "sales_order_headers"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          code: string
          created_at: string | null
          created_by: string | null
          deleted_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          name: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string | null
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          updated_at?: string | null
        }
        Update: {
          code?: string
          created_at?: string | null
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      certificate_expiry_notifications: {
        Row: {
          created_at: string
          id: string
          item_id: string
          sent_date: string
          threshold_days: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          item_id: string
          sent_date?: string
          threshold_days: number
        }
        Update: {
          created_at?: string
          id?: string
          item_id?: string
          sent_date?: string
          threshold_days?: number
        }
        Relationships: [
          {
            foreignKeyName: "certificate_expiry_notifications_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "sales_order_items"
            referencedColumns: ["id"]
          },
        ]
      }
      certificate_verification_logs: {
        Row: {
          certificate_number: string
          id: string
          ip_address: string | null
          result: string
          scanned_at: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          certificate_number: string
          id?: string
          ip_address?: string | null
          result: string
          scanned_at?: string
          user_agent?: string | null
        }
        Update: {
          certificate_number?: string
          id?: string
          ip_address?: string | null
          result?: string
          scanned_at?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          created_at: string
          edited_at: string | null
          file_name: string | null
          file_size: number | null
          file_type: string | null
          file_url: string | null
          id: string
          is_global: boolean | null
          is_pinned: boolean | null
          mentions: string[] | null
          message: string
          read_at: string | null
          receiver_id: string | null
          reply_to_id: string | null
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          edited_at?: string | null
          file_name?: string | null
          file_size?: number | null
          file_type?: string | null
          file_url?: string | null
          id?: string
          is_global?: boolean | null
          is_pinned?: boolean | null
          mentions?: string[] | null
          message: string
          read_at?: string | null
          receiver_id?: string | null
          reply_to_id?: string | null
          sender_id: string
        }
        Update: {
          created_at?: string
          edited_at?: string | null
          file_name?: string | null
          file_size?: number | null
          file_type?: string | null
          file_url?: string | null
          id?: string
          is_global?: boolean | null
          is_pinned?: boolean | null
          mentions?: string[] | null
          message?: string
          read_at?: string | null
          receiver_id?: string | null
          reply_to_id?: string | null
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_reply_to_id_fkey"
            columns: ["reply_to_id"]
            isOneToOne: false
            referencedRelation: "chat_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_reactions: {
        Row: {
          created_at: string
          emoji: string
          id: string
          message_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          emoji: string
          id?: string
          message_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          emoji?: string
          id?: string
          message_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_reactions_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "chat_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      customers: {
        Row: {
          address: string | null
          city: string | null
          code: string
          created_at: string | null
          created_by: string | null
          credit_limit: number | null
          customer_type: string | null
          deleted_at: string | null
          email: string | null
          id: string
          is_active: boolean | null
          jabatan: string | null
          name: string
          notes: string | null
          npwp: string | null
          phone: string | null
          pic: string | null
          terms_payment: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          city?: string | null
          code: string
          created_at?: string | null
          created_by?: string | null
          credit_limit?: number | null
          customer_type?: string | null
          deleted_at?: string | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          jabatan?: string | null
          name: string
          notes?: string | null
          npwp?: string | null
          phone?: string | null
          pic?: string | null
          terms_payment?: string | null
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          city?: string | null
          code?: string
          created_at?: string | null
          created_by?: string | null
          credit_limit?: number | null
          customer_type?: string | null
          deleted_at?: string | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          jabatan?: string | null
          name?: string
          notes?: string | null
          npwp?: string | null
          phone?: string | null
          pic?: string | null
          terms_payment?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      delivery_card_labels: {
        Row: {
          created_at: string
          delivery_request_id: string
          id: string
          label_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          delivery_request_id: string
          id?: string
          label_id: string
        }
        Update: {
          created_at?: string
          delivery_request_id?: string
          id?: string
          label_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "delivery_card_labels_delivery_request_id_fkey"
            columns: ["delivery_request_id"]
            isOneToOne: false
            referencedRelation: "delivery_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "delivery_card_labels_label_id_fkey"
            columns: ["label_id"]
            isOneToOne: false
            referencedRelation: "delivery_labels"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_checklists: {
        Row: {
          checked_at: string | null
          checked_by: string | null
          created_at: string
          delivery_request_id: string
          id: string
          is_checked: boolean
          label: string
        }
        ComputedFields: never
        Insert: {
          checked_at?: string | null
          checked_by?: string | null
          created_at?: string
          delivery_request_id: string
          id?: string
          is_checked?: boolean
          label: string
        }
        Update: {
          checked_at?: string | null
          checked_by?: string | null
          created_at?: string
          delivery_request_id?: string
          id?: string
          is_checked?: boolean
          label?: string
        }
        Relationships: [
          {
            foreignKeyName: "delivery_checklists_delivery_request_id_fkey"
            columns: ["delivery_request_id"]
            isOneToOne: false
            referencedRelation: "delivery_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_comments: {
        Row: {
          approval_status: string | null
          approved_at: string | null
          approved_by: string | null
          created_at: string
          delivery_request_id: string
          id: string
          label_request_id: string | null
          message: string
          rejected_reason: string | null
          type: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          approval_status?: string | null
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          delivery_request_id: string
          id?: string
          label_request_id?: string | null
          message: string
          rejected_reason?: string | null
          type?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          approval_status?: string | null
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          delivery_request_id?: string
          id?: string
          label_request_id?: string | null
          message?: string
          rejected_reason?: string | null
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "delivery_comments_delivery_request_id_fkey"
            columns: ["delivery_request_id"]
            isOneToOne: false
            referencedRelation: "delivery_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_labels: {
        Row: {
          color: string
          created_at: string
          created_by: string | null
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
        }
        Update: {
          color?: string
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      delivery_orders: {
        Row: {
          created_at: string
          created_by: string | null
          do_number: string
          id: string
          notes: string | null
          sales_order_id: string
          signed_at: string | null
          signed_by: string | null
          status: string
          stock_out_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          do_number: string
          id?: string
          notes?: string | null
          sales_order_id: string
          signed_at?: string | null
          signed_by?: string | null
          status?: string
          stock_out_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          do_number?: string
          id?: string
          notes?: string | null
          sales_order_id?: string
          signed_at?: string | null
          signed_by?: string | null
          status?: string
          stock_out_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "delivery_orders_sales_order_id_fkey"
            columns: ["sales_order_id"]
            isOneToOne: false
            referencedRelation: "sales_order_headers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "delivery_orders_stock_out_id_fkey"
            columns: ["stock_out_id"]
            isOneToOne: false
            referencedRelation: "stock_out_headers"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_requests: {
        Row: {
          assigned_to: string | null
          board_status: string
          created_at: string
          created_by: string | null
          delivery_date_target: string | null
          id: string
          move_source: string
          moved_at: string | null
          moved_by: string | null
          notes: string | null
          sales_order_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          board_status?: string
          created_at?: string
          created_by?: string | null
          delivery_date_target?: string | null
          id?: string
          move_source?: string
          moved_at?: string | null
          moved_by?: string | null
          notes?: string | null
          sales_order_id: string
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          board_status?: string
          created_at?: string
          created_by?: string | null
          delivery_date_target?: string | null
          id?: string
          move_source?: string
          moved_at?: string | null
          moved_by?: string | null
          notes?: string | null
          sales_order_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "delivery_requests_sales_order_id_fkey"
            columns: ["sales_order_id"]
            isOneToOne: false
            referencedRelation: "sales_order_headers"
            referencedColumns: ["id"]
          },
        ]
      }
      destruction_order_items: {
        Row: {
          batch_id: string
          created_at: string | null
          destruction_order_id: string
          id: string
          product_id: string
          qty_to_destroy: number
        }
        ComputedFields: never
        Insert: {
          batch_id: string
          created_at?: string | null
          destruction_order_id: string
          id?: string
          product_id: string
          qty_to_destroy: number
        }
        Update: {
          batch_id?: string
          created_at?: string | null
          destruction_order_id?: string
          id?: string
          product_id?: string
          qty_to_destroy?: number
        }
        Relationships: [
          {
            foreignKeyName: "destruction_order_items_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "available_stock"
            referencedColumns: ["batch_id"]
          },
          {
            foreignKeyName: "destruction_order_items_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "inventory_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "destruction_order_items_destruction_order_id_fkey"
            columns: ["destruction_order_id"]
            isOneToOne: false
            referencedRelation: "destruction_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "destruction_order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      destruction_orders: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          bap_number: string
          created_at: string | null
          created_by: string
          destruction_date: string
          id: string
          notes: string | null
          rejected_reason: string | null
          status: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          bap_number: string
          created_at?: string | null
          created_by: string
          destruction_date?: string
          id?: string
          notes?: string | null
          rejected_reason?: string | null
          status?: string
          updated_at?: string | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          bap_number?: string
          created_at?: string | null
          created_by?: string
          destruction_date?: string
          id?: string
          notes?: string | null
          rejected_reason?: string | null
          status?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      expired_extend_logs: {
        Row: {
          batch_id: string
          extended_at: string | null
          extended_by: string
          id: string
          new_expired_date: string
          old_expired_date: string
          product_id: string
          reason: string
        }
        ComputedFields: never
        Insert: {
          batch_id: string
          extended_at?: string | null
          extended_by: string
          id?: string
          new_expired_date: string
          old_expired_date: string
          product_id: string
          reason: string
        }
        Update: {
          batch_id?: string
          extended_at?: string | null
          extended_by?: string
          id?: string
          new_expired_date?: string
          old_expired_date?: string
          product_id?: string
          reason?: string
        }
        Relationships: [
          {
            foreignKeyName: "expired_extend_logs_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "available_stock"
            referencedColumns: ["batch_id"]
          },
          {
            foreignKeyName: "expired_extend_logs_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "inventory_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expired_extend_logs_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_batches: {
        Row: {
          batch_no: string
          created_at: string | null
          expired_date: string | null
          id: string
          product_id: string
          qty_on_hand: number
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          batch_no: string
          created_at?: string | null
          expired_date?: string | null
          id?: string
          product_id: string
          qty_on_hand?: number
          updated_at?: string | null
        }
        Update: {
          batch_no?: string
          created_at?: string | null
          expired_date?: string | null
          id?: string
          product_id?: string
          qty_on_hand?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inventory_batches_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      national_holidays: {
        Row: {
          created_at: string
          created_by: string | null
          holiday_date: string
          id: string
          name: string
          year: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          holiday_date: string
          id?: string
          name: string
          year?: never
        }
        Update: {
          created_at?: string
          created_by?: string | null
          holiday_date?: string
          id?: string
          name?: string
          year?: never
        }
        Relationships: []
      }
      plan_order_headers: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          created_at: string | null
          created_by: string | null
          deleted_at: string | null
          deleted_by: string | null
          discount: number | null
          expected_delivery_date: string | null
          grand_total: number | null
          id: string
          is_deleted: boolean | null
          notes: string | null
          plan_date: string
          plan_number: string
          po_document_url: string | null
          reference_no: string | null
          shipping_cost: number | null
          short_close_approved_at: string | null
          short_close_approved_by: string | null
          short_close_create_followup: boolean
          short_close_followup_plan_order_id: string | null
          short_close_reason: string | null
          short_close_rejected_reason: string | null
          short_close_requested_at: string | null
          short_close_requested_by: string | null
          status: string
          supplier_id: string
          tax_rate: number | null
          total_amount: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          created_at?: string | null
          created_by?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          discount?: number | null
          expected_delivery_date?: string | null
          grand_total?: number | null
          id?: string
          is_deleted?: boolean | null
          notes?: string | null
          plan_date?: string
          plan_number: string
          po_document_url?: string | null
          reference_no?: string | null
          shipping_cost?: number | null
          short_close_approved_at?: string | null
          short_close_approved_by?: string | null
          short_close_create_followup?: boolean
          short_close_followup_plan_order_id?: string | null
          short_close_reason?: string | null
          short_close_rejected_reason?: string | null
          short_close_requested_at?: string | null
          short_close_requested_by?: string | null
          status?: string
          supplier_id: string
          tax_rate?: number | null
          total_amount?: number | null
          updated_at?: string | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          created_at?: string | null
          created_by?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          discount?: number | null
          expected_delivery_date?: string | null
          grand_total?: number | null
          id?: string
          is_deleted?: boolean | null
          notes?: string | null
          plan_date?: string
          plan_number?: string
          po_document_url?: string | null
          reference_no?: string | null
          shipping_cost?: number | null
          short_close_approved_at?: string | null
          short_close_approved_by?: string | null
          short_close_create_followup?: boolean
          short_close_followup_plan_order_id?: string | null
          short_close_reason?: string | null
          short_close_rejected_reason?: string | null
          short_close_requested_at?: string | null
          short_close_requested_by?: string | null
          status?: string
          supplier_id?: string
          tax_rate?: number | null
          total_amount?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "plan_order_headers_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "plan_order_headers_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers_public_view"
            referencedColumns: ["id"]
          },
        ]
      }
      plan_order_items: {
        Row: {
          created_at: string | null
          id: string
          notes: string | null
          plan_order_id: string
          planned_qty: number
          product_id: string
          qty_received: number | null
          qty_remaining: number | null
          subtotal: number | null
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          notes?: string | null
          plan_order_id: string
          planned_qty: number
          product_id: string
          qty_received?: number | null
          qty_remaining?: never
          subtotal?: never
          unit_price: number
        }
        Update: {
          created_at?: string | null
          id?: string
          notes?: string | null
          plan_order_id?: string
          planned_qty?: number
          product_id?: string
          qty_received?: number | null
          qty_remaining?: never
          subtotal?: never
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "plan_order_items_plan_order_id_fkey"
            columns: ["plan_order_id"]
            isOneToOne: false
            referencedRelation: "plan_order_headers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "plan_order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      po_tracker_archived: {
        Row: {
          archived_at: string
          archived_by: string | null
          plan_order_id: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string
          archived_by?: string | null
          plan_order_id: string
        }
        Update: {
          archived_at?: string
          archived_by?: string | null
          plan_order_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "po_tracker_archived_plan_order_id_fkey"
            columns: ["plan_order_id"]
            isOneToOne: true
            referencedRelation: "plan_order_headers"
            referencedColumns: ["id"]
          },
        ]
      }
      po_tracker_card_labels: {
        Row: {
          created_at: string
          id: string
          label_id: string
          plan_order_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          label_id: string
          plan_order_id: string
        }
        Update: {
          created_at?: string
          id?: string
          label_id?: string
          plan_order_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "po_tracker_card_labels_label_id_fkey"
            columns: ["label_id"]
            isOneToOne: false
            referencedRelation: "po_tracker_labels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "po_tracker_card_labels_plan_order_id_fkey"
            columns: ["plan_order_id"]
            isOneToOne: false
            referencedRelation: "plan_order_headers"
            referencedColumns: ["id"]
          },
        ]
      }
      po_tracker_checklists: {
        Row: {
          checked_at: string | null
          checked_by: string | null
          checklist_date: string | null
          checklist_key: string
          id: string
          is_checked: boolean
          plan_order_id: string
        }
        ComputedFields: never
        Insert: {
          checked_at?: string | null
          checked_by?: string | null
          checklist_date?: string | null
          checklist_key: string
          id?: string
          is_checked?: boolean
          plan_order_id: string
        }
        Update: {
          checked_at?: string | null
          checked_by?: string | null
          checklist_date?: string | null
          checklist_key?: string
          id?: string
          is_checked?: boolean
          plan_order_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "po_tracker_checklists_plan_order_id_fkey"
            columns: ["plan_order_id"]
            isOneToOne: false
            referencedRelation: "plan_order_headers"
            referencedColumns: ["id"]
          },
        ]
      }
      po_tracker_comment_reads: {
        Row: {
          id: string
          last_read_at: string
          plan_order_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          last_read_at?: string
          plan_order_id: string
          user_id: string
        }
        Update: {
          id?: string
          last_read_at?: string
          plan_order_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "po_tracker_comment_reads_plan_order_id_fkey"
            columns: ["plan_order_id"]
            isOneToOne: false
            referencedRelation: "plan_order_headers"
            referencedColumns: ["id"]
          },
        ]
      }
      po_tracker_comments: {
        Row: {
          created_at: string
          id: string
          message: string
          plan_order_id: string
          type: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message: string
          plan_order_id: string
          type?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          plan_order_id?: string
          type?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "po_tracker_comments_plan_order_id_fkey"
            columns: ["plan_order_id"]
            isOneToOne: false
            referencedRelation: "plan_order_headers"
            referencedColumns: ["id"]
          },
        ]
      }
      po_tracker_labels: {
        Row: {
          color: string
          created_at: string
          created_by: string | null
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
        }
        Update: {
          color?: string
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          barcode: string | null
          category_id: string | null
          created_at: string | null
          created_by: string | null
          deleted_at: string | null
          description: string | null
          id: string
          image_url: string | null
          is_active: boolean | null
          location_rack: string | null
          max_stock: number | null
          min_stock: number | null
          name: string
          photo_url: string | null
          purchase_price: number
          selling_price: number | null
          sku: string | null
          supplier_id: string | null
          unit_id: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          barcode?: string | null
          category_id?: string | null
          created_at?: string | null
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          location_rack?: string | null
          max_stock?: number | null
          min_stock?: number | null
          name: string
          photo_url?: string | null
          purchase_price?: number
          selling_price?: number | null
          sku?: string | null
          supplier_id?: string | null
          unit_id?: string | null
          updated_at?: string | null
        }
        Update: {
          barcode?: string | null
          category_id?: string | null
          created_at?: string | null
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          location_rack?: string | null
          max_stock?: number | null
          min_stock?: number | null
          name?: string
          photo_url?: string | null
          purchase_price?: number
          selling_price?: number | null
          sku?: string | null
          supplier_id?: string | null
          unit_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers_public_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          email: string
          full_name: string | null
          id: string
          is_active: boolean | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          email: string
          full_name?: string | null
          id: string
          is_active?: boolean | null
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string
          full_name?: string | null
          id?: string
          is_active?: boolean | null
          updated_at?: string | null
        }
        Relationships: []
      }
      proforma_invoice_items: {
        Row: {
          created_at: string | null
          discount: number | null
          id: string
          notes: string | null
          product_id: string | null
          product_name: string
          proforma_invoice_id: string
          qty: number
          subtotal: number
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          discount?: number | null
          id?: string
          notes?: string | null
          product_id?: string | null
          product_name: string
          proforma_invoice_id: string
          qty: number
          subtotal?: number
          unit_price: number
        }
        Update: {
          created_at?: string | null
          discount?: number | null
          id?: string
          notes?: string | null
          product_id?: string | null
          product_name?: string
          proforma_invoice_id?: string
          qty?: number
          subtotal?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "proforma_invoice_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "proforma_invoice_items_proforma_invoice_id_fkey"
            columns: ["proforma_invoice_id"]
            isOneToOne: false
            referencedRelation: "proforma_invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      proforma_invoices: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          created_at: string | null
          created_by: string | null
          customer_id: string
          customer_type: string | null
          delivery_request_id: string | null
          discount: number | null
          dp_percent: number | null
          grand_total: number
          id: string
          materai_amount: number | null
          notes: string | null
          other_costs: number | null
          payment_note: string | null
          payment_terms: string | null
          pi_number: string
          rejected_reason: string | null
          sales_order_id: string
          shipping_cost: number | null
          status: string
          subtotal: number
          tax_amount: number | null
          tax_rate: number | null
          term_days: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          created_at?: string | null
          created_by?: string | null
          customer_id: string
          customer_type?: string | null
          delivery_request_id?: string | null
          discount?: number | null
          dp_percent?: number | null
          grand_total?: number
          id?: string
          materai_amount?: number | null
          notes?: string | null
          other_costs?: number | null
          payment_note?: string | null
          payment_terms?: string | null
          pi_number: string
          rejected_reason?: string | null
          sales_order_id: string
          shipping_cost?: number | null
          status?: string
          subtotal?: number
          tax_amount?: number | null
          tax_rate?: number | null
          term_days?: number | null
          updated_at?: string | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          created_at?: string | null
          created_by?: string | null
          customer_id?: string
          customer_type?: string | null
          delivery_request_id?: string | null
          discount?: number | null
          dp_percent?: number | null
          grand_total?: number
          id?: string
          materai_amount?: number | null
          notes?: string | null
          other_costs?: number | null
          payment_note?: string | null
          payment_terms?: string | null
          pi_number?: string
          rejected_reason?: string | null
          sales_order_id?: string
          shipping_cost?: number | null
          status?: string
          subtotal?: number
          tax_amount?: number | null
          tax_rate?: number | null
          term_days?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "proforma_invoices_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "proforma_invoices_delivery_request_id_fkey"
            columns: ["delivery_request_id"]
            isOneToOne: false
            referencedRelation: "delivery_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "proforma_invoices_sales_order_id_fkey"
            columns: ["sales_order_id"]
            isOneToOne: false
            referencedRelation: "sales_order_headers"
            referencedColumns: ["id"]
          },
        ]
      }
      push_tokens: {
        Row: {
          created_at: string | null
          device_type: string | null
          id: string
          token: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          device_type?: string | null
          id?: string
          token: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          device_type?: string | null
          id?: string
          token?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      sales_order_headers: {
        Row: {
          allocation_type: string
          approved_at: string | null
          approved_by: string | null
          calibration_received_at: string | null
          calibration_status: string | null
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          created_at: string | null
          created_by: string | null
          customer_id: string
          customer_po_number: string | null
          customer_request_notes: string | null
          deleted_at: string | null
          deleted_by: string | null
          delivery_deadline: string
          discount: number | null
          grand_total: number | null
          id: string
          is_deleted: boolean | null
          notes: string | null
          order_date: string
          order_type: string
          payment_verified_at: string | null
          po_document_url: string | null
          project_instansi: string
          sales_name: string
          sales_order_number: string
          sales_pulse_reference_number: string | null
          service_location: string | null
          service_pic_name: string | null
          service_pic_phone: string | null
          ship_to_address: string | null
          shipping_cost: number | null
          spk_confirmed_at: string | null
          spk_confirmed_file_name: string | null
          spk_confirmed_file_url: string | null
          spk_issued_at: string | null
          spk_number: string | null
          status: string
          target_completion_date: string | null
          tax_rate: number | null
          total_amount: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          allocation_type: string
          approved_at?: string | null
          approved_by?: string | null
          calibration_received_at?: string | null
          calibration_status?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          created_at?: string | null
          created_by?: string | null
          customer_id: string
          customer_po_number?: string | null
          customer_request_notes?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          delivery_deadline: string
          discount?: number | null
          grand_total?: number | null
          id?: string
          is_deleted?: boolean | null
          notes?: string | null
          order_date?: string
          order_type?: string
          payment_verified_at?: string | null
          po_document_url?: string | null
          project_instansi: string
          sales_name: string
          sales_order_number: string
          sales_pulse_reference_number?: string | null
          service_location?: string | null
          service_pic_name?: string | null
          service_pic_phone?: string | null
          ship_to_address?: string | null
          shipping_cost?: number | null
          spk_confirmed_at?: string | null
          spk_confirmed_file_name?: string | null
          spk_confirmed_file_url?: string | null
          spk_issued_at?: string | null
          spk_number?: string | null
          status?: string
          target_completion_date?: string | null
          tax_rate?: number | null
          total_amount?: number | null
          updated_at?: string | null
        }
        Update: {
          allocation_type?: string
          approved_at?: string | null
          approved_by?: string | null
          calibration_received_at?: string | null
          calibration_status?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          created_at?: string | null
          created_by?: string | null
          customer_id?: string
          customer_po_number?: string | null
          customer_request_notes?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          delivery_deadline?: string
          discount?: number | null
          grand_total?: number | null
          id?: string
          is_deleted?: boolean | null
          notes?: string | null
          order_date?: string
          order_type?: string
          payment_verified_at?: string | null
          po_document_url?: string | null
          project_instansi?: string
          sales_name?: string
          sales_order_number?: string
          sales_pulse_reference_number?: string | null
          service_location?: string | null
          service_pic_name?: string | null
          service_pic_phone?: string | null
          ship_to_address?: string | null
          shipping_cost?: number | null
          spk_confirmed_at?: string | null
          spk_confirmed_file_name?: string | null
          spk_confirmed_file_url?: string | null
          spk_issued_at?: string | null
          spk_number?: string | null
          status?: string
          target_completion_date?: string | null
          tax_rate?: number | null
          total_amount?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sales_order_headers_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      sales_order_items: {
        Row: {
          additional_information: string | null
          calibration_date: string | null
          calibration_gas: string | null
          calibration_method: string | null
          certificate_issued_at: string | null
          certificate_number: string | null
          certificate_revoked_at: string | null
          certificate_revoked_by: string | null
          certificate_revoked_reason: string | null
          certificate_validity_months: number
          next_calibration_recommendation: string
          bast_special_note: string | null
          certificate_verify_token: string | null
          condition_notes: string | null
          correction: string | null
          created_at: string | null
          description: string | null
          discount: number | null
          env_humidity: number | null
          env_temperature: number | null
          feasibility_notes: string | null
          feasibility_status: string | null
          id: string
          instrument_brand_model: string | null
          instrument_name: string | null
          instrument_serial_number: string | null
          item_type: string
          measurement_range: string | null
          monitoring_reading: string | null
          notes: string | null
          ordered_qty: number
          product_id: string | null
          qty_delivered: number | null
          qty_remaining: number | null
          sales_order_id: string
          sla_working_days: number | null
          standard_applied: string | null
          subtotal: number | null
          tax_rate: number | null
          traceability: string | null
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          additional_information?: string | null
          calibration_date?: string | null
          calibration_gas?: string | null
          calibration_method?: string | null
          certificate_issued_at?: string | null
          certificate_number?: string | null
          certificate_revoked_at?: string | null
          certificate_revoked_by?: string | null
          certificate_revoked_reason?: string | null
          certificate_validity_months?: number
          next_calibration_recommendation?: string
          bast_special_note?: string | null
          certificate_verify_token?: string | null
          condition_notes?: string | null
          correction?: string | null
          created_at?: string | null
          description?: string | null
          discount?: number | null
          env_humidity?: number | null
          env_temperature?: number | null
          feasibility_notes?: string | null
          feasibility_status?: string | null
          id?: string
          instrument_brand_model?: string | null
          instrument_name?: string | null
          instrument_serial_number?: string | null
          item_type?: string
          measurement_range?: string | null
          monitoring_reading?: string | null
          notes?: string | null
          ordered_qty: number
          product_id?: string | null
          qty_delivered?: number | null
          qty_remaining?: never
          sales_order_id: string
          sla_working_days?: number | null
          standard_applied?: string | null
          subtotal?: never
          tax_rate?: number | null
          traceability?: string | null
          unit_price: number
        }
        Update: {
          additional_information?: string | null
          calibration_date?: string | null
          calibration_gas?: string | null
          calibration_method?: string | null
          certificate_issued_at?: string | null
          certificate_number?: string | null
          certificate_revoked_at?: string | null
          certificate_revoked_by?: string | null
          certificate_revoked_reason?: string | null
          certificate_validity_months?: number
          next_calibration_recommendation?: string
          bast_special_note?: string | null
          certificate_verify_token?: string | null
          condition_notes?: string | null
          correction?: string | null
          created_at?: string | null
          description?: string | null
          discount?: number | null
          env_humidity?: number | null
          env_temperature?: number | null
          feasibility_notes?: string | null
          feasibility_status?: string | null
          id?: string
          instrument_brand_model?: string | null
          instrument_name?: string | null
          instrument_serial_number?: string | null
          item_type?: string
          measurement_range?: string | null
          monitoring_reading?: string | null
          notes?: string | null
          ordered_qty?: number
          product_id?: string | null
          qty_delivered?: number | null
          qty_remaining?: never
          sales_order_id?: string
          sla_working_days?: number | null
          standard_applied?: string | null
          subtotal?: never
          tax_rate?: number | null
          traceability?: string | null
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "sales_order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_order_items_sales_order_id_fkey"
            columns: ["sales_order_id"]
            isOneToOne: false
            referencedRelation: "sales_order_headers"
            referencedColumns: ["id"]
          },
        ]
      }
      sales_pulse_sync_logs: {
        Row: {
          created_at: string
          direction: string
          endpoint: string
          error_message: string | null
          http_method: string
          id: string
          reference_number: string | null
          request_payload: Json | null
          response_payload: Json | null
          retry_count: number
          sales_order_id: string | null
          status: string
          status_code: number | null
          triggered_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          direction?: string
          endpoint: string
          error_message?: string | null
          http_method?: string
          id?: string
          reference_number?: string | null
          request_payload?: Json | null
          response_payload?: Json | null
          retry_count?: number
          sales_order_id?: string | null
          status?: string
          status_code?: number | null
          triggered_by?: string | null
        }
        Update: {
          created_at?: string
          direction?: string
          endpoint?: string
          error_message?: string | null
          http_method?: string
          id?: string
          reference_number?: string | null
          request_payload?: Json | null
          response_payload?: Json | null
          retry_count?: number
          sales_order_id?: string | null
          status?: string
          status_code?: number | null
          triggered_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sales_pulse_sync_logs_sales_order_id_fkey"
            columns: ["sales_order_id"]
            isOneToOne: false
            referencedRelation: "sales_order_headers"
            referencedColumns: ["id"]
          },
        ]
      }
      settings: {
        Row: {
          created_at: string | null
          id: string
          key: string
          updated_at: string | null
          value: Json | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          key: string
          updated_at?: string | null
          value?: Json | null
        }
        Update: {
          created_at?: string | null
          id?: string
          key?: string
          updated_at?: string | null
          value?: Json | null
        }
        Relationships: []
      }
      stock_adjustment_items: {
        Row: {
          adjustment_id: string
          adjustment_qty: number
          batch_id: string
          created_at: string | null
          id: string
          new_batch_no: string | null
          new_expired_date: string | null
          notes: string | null
          product_id: string
        }
        ComputedFields: never
        Insert: {
          adjustment_id: string
          adjustment_qty: number
          batch_id: string
          created_at?: string | null
          id?: string
          new_batch_no?: string | null
          new_expired_date?: string | null
          notes?: string | null
          product_id: string
        }
        Update: {
          adjustment_id?: string
          adjustment_qty?: number
          batch_id?: string
          created_at?: string | null
          id?: string
          new_batch_no?: string | null
          new_expired_date?: string | null
          notes?: string | null
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_adjustment_items_adjustment_id_fkey"
            columns: ["adjustment_id"]
            isOneToOne: false
            referencedRelation: "stock_adjustments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_adjustment_items_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "available_stock"
            referencedColumns: ["batch_id"]
          },
          {
            foreignKeyName: "stock_adjustment_items_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "inventory_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_adjustment_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_adjustments: {
        Row: {
          adjustment_date: string
          adjustment_number: string
          approved_at: string | null
          approved_by: string | null
          attachment_url: string | null
          created_at: string | null
          created_by: string | null
          deleted_at: string | null
          deleted_by: string | null
          id: string
          is_deleted: boolean | null
          reason: string
          rejected_reason: string | null
          status: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          adjustment_date?: string
          adjustment_number: string
          approved_at?: string | null
          approved_by?: string | null
          attachment_url?: string | null
          created_at?: string | null
          created_by?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          id?: string
          is_deleted?: boolean | null
          reason: string
          rejected_reason?: string | null
          status?: string
          updated_at?: string | null
        }
        Update: {
          adjustment_date?: string
          adjustment_number?: string
          approved_at?: string | null
          approved_by?: string | null
          attachment_url?: string | null
          created_at?: string | null
          created_by?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          id?: string
          is_deleted?: boolean | null
          reason?: string
          rejected_reason?: string | null
          status?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      stock_in_headers: {
        Row: {
          created_at: string | null
          created_by: string | null
          delivery_note_url: string | null
          id: string
          notes: string | null
          plan_order_id: string
          received_date: string
          stock_in_number: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          created_by?: string | null
          delivery_note_url?: string | null
          id?: string
          notes?: string | null
          plan_order_id: string
          received_date?: string
          stock_in_number: string
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          delivery_note_url?: string | null
          id?: string
          notes?: string | null
          plan_order_id?: string
          received_date?: string
          stock_in_number?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_in_headers_plan_order_id_fkey"
            columns: ["plan_order_id"]
            isOneToOne: false
            referencedRelation: "plan_order_headers"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_in_items: {
        Row: {
          batch_no: string
          created_at: string | null
          expired_date: string | null
          id: string
          plan_order_item_id: string
          product_id: string
          qty_received: number
          stock_in_id: string
        }
        ComputedFields: never
        Insert: {
          batch_no: string
          created_at?: string | null
          expired_date?: string | null
          id?: string
          plan_order_item_id: string
          product_id: string
          qty_received: number
          stock_in_id: string
        }
        Update: {
          batch_no?: string
          created_at?: string | null
          expired_date?: string | null
          id?: string
          plan_order_item_id?: string
          product_id?: string
          qty_received?: number
          stock_in_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_in_items_plan_order_item_id_fkey"
            columns: ["plan_order_item_id"]
            isOneToOne: false
            referencedRelation: "plan_order_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_in_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_in_items_stock_in_id_fkey"
            columns: ["stock_in_id"]
            isOneToOne: false
            referencedRelation: "stock_in_headers"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_out_headers: {
        Row: {
          booking_status: string
          created_at: string | null
          created_by: string | null
          delivered_at: string | null
          delivery_actual_date: string | null
          delivery_date: string
          delivery_note_url: string | null
          delivery_number: string | null
          id: string
          notes: string | null
          released_at: string | null
          released_reason: string | null
          sales_order_id: string
          skip_stock_deduction: boolean
          stock_out_number: string
        }
        ComputedFields: never
        Insert: {
          booking_status?: string
          created_at?: string | null
          created_by?: string | null
          delivered_at?: string | null
          delivery_actual_date?: string | null
          delivery_date?: string
          delivery_note_url?: string | null
          delivery_number?: string | null
          id?: string
          notes?: string | null
          released_at?: string | null
          released_reason?: string | null
          sales_order_id: string
          skip_stock_deduction?: boolean
          stock_out_number: string
        }
        Update: {
          booking_status?: string
          created_at?: string | null
          created_by?: string | null
          delivered_at?: string | null
          delivery_actual_date?: string | null
          delivery_date?: string
          delivery_note_url?: string | null
          delivery_number?: string | null
          id?: string
          notes?: string | null
          released_at?: string | null
          released_reason?: string | null
          sales_order_id?: string
          skip_stock_deduction?: boolean
          stock_out_number?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_out_headers_sales_order_id_fkey"
            columns: ["sales_order_id"]
            isOneToOne: false
            referencedRelation: "sales_order_headers"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_out_items: {
        Row: {
          batch_id: string
          created_at: string | null
          id: string
          product_id: string
          qty_out: number
          sales_order_item_id: string | null
          stock_out_id: string
        }
        ComputedFields: never
        Insert: {
          batch_id: string
          created_at?: string | null
          id?: string
          product_id: string
          qty_out: number
          sales_order_item_id?: string | null
          stock_out_id: string
        }
        Update: {
          batch_id?: string
          created_at?: string | null
          id?: string
          product_id?: string
          qty_out?: number
          sales_order_item_id?: string | null
          stock_out_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_out_items_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "available_stock"
            referencedColumns: ["batch_id"]
          },
          {
            foreignKeyName: "stock_out_items_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "inventory_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_out_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_out_items_sales_order_item_id_fkey"
            columns: ["sales_order_item_id"]
            isOneToOne: false
            referencedRelation: "sales_order_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_out_items_stock_out_id_fkey"
            columns: ["stock_out_id"]
            isOneToOne: false
            referencedRelation: "stock_out_headers"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_transactions: {
        Row: {
          batch_id: string | null
          created_at: string | null
          created_by: string | null
          id: string
          notes: string | null
          product_id: string
          quantity: number
          reference_id: string | null
          reference_number: string | null
          reference_type: string | null
          transaction_type: string
        }
        ComputedFields: never
        Insert: {
          batch_id?: string | null
          created_at?: string | null
          created_by?: string | null
          id?: string
          notes?: string | null
          product_id: string
          quantity: number
          reference_id?: string | null
          reference_number?: string | null
          reference_type?: string | null
          transaction_type: string
        }
        Update: {
          batch_id?: string | null
          created_at?: string | null
          created_by?: string | null
          id?: string
          notes?: string | null
          product_id?: string
          quantity?: number
          reference_id?: string | null
          reference_number?: string | null
          reference_type?: string | null
          transaction_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_transactions_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "available_stock"
            referencedColumns: ["batch_id"]
          },
          {
            foreignKeyName: "stock_transactions_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "inventory_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_transactions_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      suppliers: {
        Row: {
          address: string | null
          city: string | null
          code: string
          contact_person: string | null
          created_at: string | null
          created_by: string | null
          deleted_at: string | null
          email: string | null
          id: string
          is_active: boolean | null
          name: string
          notes: string | null
          npwp: string | null
          phone: string | null
          terms_payment: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          city?: string | null
          code: string
          contact_person?: string | null
          created_at?: string | null
          created_by?: string | null
          deleted_at?: string | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          notes?: string | null
          npwp?: string | null
          phone?: string | null
          terms_payment?: string | null
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          city?: string | null
          code?: string
          contact_person?: string | null
          created_at?: string | null
          created_by?: string | null
          deleted_at?: string | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          notes?: string | null
          npwp?: string | null
          phone?: string | null
          terms_payment?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      units: {
        Row: {
          code: string
          created_at: string | null
          created_by: string | null
          deleted_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          name: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string | null
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          updated_at?: string | null
        }
        Update: {
          code?: string
          created_at?: string | null
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_signatures: {
        Row: {
          created_at: string
          id: string
          signature_path: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          signature_path: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          signature_path?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      available_stock: {
        Row: {
          batch_id: string | null
          batch_no: string | null
          expired_date: string | null
          product_id: string | null
          qty_available: number | null
          qty_booked: number | null
          qty_on_hand: number | null
        }
        ComputedFields: never
        Insert: {
          batch_id?: string | null
          batch_no?: string | null
          expired_date?: string | null
          product_id?: string | null
          qty_available?: never
          qty_booked?: never
          qty_on_hand?: number | null
        }
        Update: {
          batch_id?: string | null
          batch_no?: string | null
          expired_date?: string | null
          product_id?: string | null
          qty_available?: never
          qty_booked?: never
          qty_on_hand?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "inventory_batches_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles_chat_view: {
        Row: {
          avatar_url: string | null
          full_name: string | null
          id: string | null
          is_active: boolean | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          full_name?: string | null
          id?: string | null
          is_active?: boolean | null
        }
        Update: {
          avatar_url?: string | null
          full_name?: string | null
          id?: string | null
          is_active?: boolean | null
        }
        Relationships: []
      }
      suppliers_public_view: {
        Row: {
          city: string | null
          code: string | null
          created_at: string | null
          id: string | null
          is_active: boolean | null
          name: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          code?: string | null
          created_at?: string | null
          id?: string | null
          is_active?: boolean | null
          name?: string | null
          updated_at?: string | null
        }
        Update: {
          city?: string | null
          code?: string | null
          created_at?: string | null
          id?: string | null
          is_active?: boolean | null
          name?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      approve_destruction_order: {
        Args: { p_destruction_order_id: string }
        Returns: undefined
      }
      cleanup_old_chat_messages: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      delete_certificate: { Args: { p_item_id: string }; Returns: Json }
      extend_batch_expiry: {
        Args: {
          p_batch_id: string
          p_new_expired_date: string
          p_reason: string
        }
        Returns: undefined
      }
      generate_bap_number: { Args: Record<PropertyKey, never>; Returns: string }
      get_calibration_checklist_users: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      get_my_email: { Args: Record<PropertyKey, never>; Returns: string }
      get_sanitized_error_message: {
        Args: { p_sqlerrm: string; p_sqlstate: string }
        Returns: string
      }
      get_user_email: { Args: { _user_id: string }; Returns: string }
      get_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      guard_role_write: {
        Args: { _allowed: Database["public"]["Enums"]["app_role"][] }
        Returns: undefined
      }
      has_any_role: {
        Args: {
          _roles: Database["public"]["Enums"]["app_role"][]
          _user_id: string
        }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_calibration_checker: { Args: { _user_id: string }; Returns: boolean }
      issue_calibration_certificates: {
        Args: { p_so_id: string }
        Returns: {
          certificate_issued_at: string
          certificate_number: string
          item_id: string
        }[]
      }
      issue_calibration_spk: {
        Args: { p_so_id: string }
        Returns: {
          spk_issued_at: string
          spk_number: string
        }[]
      }
      list_backup_tables: {
        Args: Record<PropertyKey, never>
        Returns: {
          primary_key: string
          table_name: string
        }[]
      }
      plan_order_approve: {
        Args: { approve_reason?: string; order_id: string }
        Returns: Json
      }
      plan_order_approve_revision: { Args: { order_id: string }; Returns: Json }
      plan_order_approve_short_close: {
        Args: { order_id: string }
        Returns: Json
      }
      plan_order_cancel: { Args: { order_id: string }; Returns: Json }
      plan_order_create: {
        Args: { attachment_meta?: Json; header_data: Json; items_data: Json }
        Returns: Json
      }
      plan_order_reject_revision: {
        Args: { order_id: string; reject_reason?: string }
        Returns: Json
      }
      plan_order_reject_short_close: {
        Args: { order_id: string; reject_reason: string }
        Returns: Json
      }
      plan_order_request_revision: {
        Args: { order_id: string; revision_reason: string }
        Returns: Json
      }
      plan_order_request_short_close: {
        Args: { create_followup?: boolean; order_id: string; reason: string }
        Returns: Json
      }
      plan_order_soft_delete: { Args: { order_id: string }; Returns: Json }
      plan_order_update: {
        Args: { header_data: Json; items_data: Json; order_id: string }
        Returns: Json
      }
      recompute_sales_order_totals: {
        Args: { _order_id: string }
        Returns: undefined
      }
      reject_destruction_order: {
        Args: { p_destruction_order_id: string; p_reason: string }
        Returns: undefined
      }
      revoke_certificate: {
        Args: { p_item_id: string; p_reason: string }
        Returns: Json
      }
      sales_order_approve: {
        Args: { approve_reason?: string; order_id: string }
        Returns: Json
      }
      sales_order_approve_revision: {
        Args: { order_id: string }
        Returns: Json
      }
      sales_order_cancel: {
        Args: { cancel_reason: string; order_id: string }
        Returns: Json
      }
      sales_order_cancel_delivered: {
        Args: { order_id: string; reason: string }
        Returns: Json
      }
      sales_order_create: {
        Args: { attachment_meta?: Json; header_data: Json; items_data: Json }
        Returns: Json
      }
      sales_order_force_revision_qty: {
        Args: { order_id: string; reason: string }
        Returns: Json
      }
      sales_order_reject_revision: {
        Args: { order_id: string; reject_reason?: string }
        Returns: Json
      }
      sales_order_request_revision: {
        Args: { order_id: string; revision_reason: string }
        Returns: Json
      }
      sales_order_revise_pricing: {
        Args: { items: Json; order_id: string; reason: string }
        Returns: Json
      }
      sales_order_revise_qty: {
        Args: { items: Json; order_id: string; reason: string }
        Returns: Json
      }
      sales_order_soft_delete: { Args: { order_id: string }; Returns: Json }
      sales_order_update: {
        Args: { header_data: Json; items_data: Json; order_id: string }
        Returns: Json
      }
      stock_adjustment_approve: {
        Args: { p_adjustment_id: string }
        Returns: Json
      }
      stock_adjustment_create: {
        Args: { attachment_meta?: Json; header_data: Json; items_data: Json }
        Returns: Json
      }
      stock_adjustment_reject: {
        Args: { p_adjustment_id: string; reject_reason?: string }
        Returns: Json
      }
      stock_adjustment_soft_delete: {
        Args: { p_adjustment_id: string }
        Returns: Json
      }
      stock_adjustment_update: {
        Args: { adjustment_id: string; header_data: Json; items_data: Json }
        Returns: Json
      }
      stock_in_create: {
        Args: { header_data: Json; items_data: Json }
        Returns: Json
      }
      stock_out_confirm_delivery: {
        Args: { p_stock_out_id: string }
        Returns: Json
      }
      stock_out_create: {
        Args: { header_data: Json; items_data: Json }
        Returns: Json
      }
      stock_out_release_booking: {
        Args: { p_reason: string; p_stock_out_id: string }
        Returns: Json
      }
      stock_out_undo_delivery: {
        Args: {
          p_delivery_request_id?: string
          p_reason: string
          p_stock_out_id: string
        }
        Returns: Json
      }
      sync_calibration_delivered: {
        Args: { p_delivered: boolean; p_so_id: string }
        Returns: undefined
      }
      sync_calibration_receipt_status: {
        Args: { p_received: boolean; p_so_id: string }
        Returns: undefined
      }
      sync_calibration_spk_confirmed: {
        Args: { p_confirmed: boolean; p_so_id: string }
        Returns: undefined
      }
      validate_adjustment_quantity: { Args: { qty: number }; Returns: boolean }
      validate_date_range: {
        Args: { end_date: string; start_date: string }
        Returns: boolean
      }
      validate_date_reasonable: { Args: { dt: string }; Returns: boolean }
      validate_percentage: { Args: { pct: number }; Returns: boolean }
      validate_price: { Args: { price: number }; Returns: boolean }
      validate_quantity: { Args: { qty: number }; Returns: boolean }
      validate_quantity_allow_zero: { Args: { qty: number }; Returns: boolean }
      validate_string_length: {
        Args: { max_length: number; str: string }
        Returns: boolean
      }
      validate_uuid_exists: {
        Args: { table_name: string; uuid_val: string }
        Returns: boolean
      }
      verify_certificate: {
        Args: { p_number: string; p_token: string }
        Returns: {
          brand_model: string
          calibration_method: string
          certificate_issued_at: string
          certificate_number: string
          customer_name: string
          expires_at: string
          instrument_name: string
          measurement_range: string
          revoked_at: string
          revoked_reason: string
          sales_order_number: string
          serial_number: string
          spk_number: string
          status: string
        }[]
      }
    }
    Enums: {
      app_role:
        | "super_admin"
        | "admin"
        | "finance"
        | "purchasing"
        | "warehouse"
        | "sales"
        | "viewer"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: [
        "super_admin",
        "admin",
        "finance",
        "purchasing",
        "warehouse",
        "sales",
        "viewer",
      ],
    },
  },
} as const
