// src/app/(admin)/finanzas/components/pdf/DocumentPDF.tsx

"use client";

import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';

// NO registrar fuentes externas - usar fuentes estándar

const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontFamily: 'Helvetica',
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 16,
    backgroundColor: '#0f172a',
    borderRadius: 6,
    marginBottom: 16,
  },
  headerLeft: {
    maxWidth: '60%',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 700,
    color: '#ffffff',
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 9,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  headerRight: {
    textAlign: 'right',
  },
  docType: {
    fontSize: 9,
    fontWeight: 700,
    color: '#f97316',
    textTransform: 'uppercase',
    letterSpacing: 1,
    backgroundColor: 'rgba(249, 115, 22, 0.15)',
    padding: '2px 10px',
    borderRadius: 16,
    marginBottom: 4,
    alignSelf: 'flex-end',
  },
  docNumber: {
    fontSize: 16,
    fontWeight: 700,
    color: '#ffffff',
  },
  docDate: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 2,
  },
  infoSection: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#f8fafc',
    borderRadius: 6,
    marginBottom: 12,
    gap: 12,
    flexWrap: 'wrap',
  },
  entityInfo: {
    flex: 1,
    minWidth: 150,
  },
  entityLabel: {
    fontSize: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    color: '#6b7280',
    fontWeight: 600,
    marginBottom: 2,
  },
  entityName: {
    fontSize: 12,
    fontWeight: 700,
    color: '#111827',
  },
  entityDetail: {
    fontSize: 9,
    color: '#6b7280',
    marginTop: 2,
  },
  docMeta: {
    flexDirection: 'row',
    gap: 16,
    marginLeft: 'auto',
  },
  metaItem: {
    textAlign: 'right',
  },
  metaLabel: {
    fontSize: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    color: '#6b7280',
    fontWeight: 600,
  },
  metaValue: {
    fontSize: 11,
    fontWeight: 600,
    color: '#111827',
  },
  table: {
    marginTop: 6,
    marginBottom: 6,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f1f5f9',
    borderBottom: '1px solid #e2e8f0',
    paddingVertical: 6,
    paddingHorizontal: 6,
  },
  tableHeaderCell: {
    fontSize: 8,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    color: '#475569',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottom: '1px solid #e5e7eb',
    paddingVertical: 6,
    paddingHorizontal: 6,
  },
  tableCell: {
    fontSize: 9,
    color: '#111827',
  },
  tableCellRight: {
    fontSize: 9,
    color: '#111827',
    textAlign: 'right',
  },
  tableCellCenter: {
    fontSize: 9,
    color: '#111827',
    textAlign: 'center',
  },
  colDescription: { width: '50%' },
  colQuantity: { width: '15%', textAlign: 'center' },
  colUnitPrice: { width: '20%', textAlign: 'right' },
  colTotal: { width: '15%', textAlign: 'right' },
  totalsSection: {
    marginTop: 8,
    paddingTop: 8,
    borderTop: '1px solid #e5e7eb',
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  totalsGrid: {
    width: 240,
  },
  totalsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  totalsLabel: {
    fontSize: 10,
    color: '#6b7280',
  },
  totalsValue: {
    fontSize: 10,
    fontWeight: 600,
    color: '#111827',
  },
  totalsTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 6,
    marginTop: 2,
    borderTop: '1px solid #111827',
  },
  totalsTotalLabel: {
    fontSize: 12,
    fontWeight: 700,
    color: '#111827',
  },
  totalsTotalValue: {
    fontSize: 16,
    fontWeight: 800,
    color: '#111827',
  },
  paymentsSection: {
    marginTop: 12,
    paddingTop: 8,
    borderTop: '1px solid #e5e7eb',
  },
  paymentsTitle: {
    fontSize: 10,
    fontWeight: 700,
    color: '#111827',
    marginBottom: 6,
  },
  paymentRow: {
    flexDirection: 'row',
    borderBottom: '1px solid #f3f4f6',
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  paymentDate: {
    width: '30%',
    fontSize: 8,
    color: '#111827',
  },
  paymentNote: {
    width: '45%',
    fontSize: 8,
    color: '#6b7280',
  },
  paymentAmount: {
    width: '25%',
    fontSize: 8,
    fontWeight: 600,
    color: '#111827',
    textAlign: 'right',
  },
  footer: {
    marginTop: 16,
    paddingTop: 8,
    borderTop: '1px solid #e5e7eb',
    flexDirection: 'row',
    justifyContent: 'space-between',
    fontSize: 8,
    color: '#9ca3af',
  },
  footerNotes: {
    color: '#6b7280',
    maxWidth: '60%',
  },
  noDataText: {
    fontSize: 9,
    color: '#6b7280',
    textAlign: 'center',
    paddingVertical: 12,
  },
});

interface DocumentPDFProps {
  item: any;
  activeTab: string;
  tenant: any;
  rates: any;
  formatCurrency: (value: number, currencyCode?: string, exchangeRate?: number) => string;
  formatDate: (value?: string) => string;
  getEntityFromItem: (item: any) => any;
  getLineItems: (item: any) => any[];
}

// Función para sanitizar texto - elimina caracteres problemáticos
const sanitizeText = (text: any): string => {
  if (!text) return '';
  const str = String(text);
  // Eliminar caracteres no ASCII y emojis
  return str.replace(/[^\x20-\x7E\u00C0-\u00FF]/g, '').trim();
};

export const DocumentPDF = ({
  item,
  activeTab,
  tenant,
  rates,
  formatCurrency,
  formatDate,
  getEntityFromItem,
  getLineItems,
}: DocumentPDFProps) => {
  // Validar que item existe
  if (!item) {
    return (
      <Document>
        <Page size="A4" style={styles.page}>
          <Text>Error: No hay datos para generar el documento</Text>
        </Page>
      </Document>
    );
  }

  const storeName = tenant?.settings?.business_name || tenant?.name || "Nombre del negocio";
  const rif = tenant?.settings?.rif || "";
  const address = tenant?.settings?.address || "";
  const phone = tenant?.settings?.phone || "";
  const email = tenant?.settings?.email || "";

  const currency = item?.currency || "VES";
  const exchangeRate = Number(item?.exchange_rate || 1);

  const formatDocCurrency = (value: number) => {
    return formatCurrency(value || 0, currency, exchangeRate);
  };

  const items = getLineItems(item) || [];
  const subtotal = items.reduce((s: number, li: any) => s + Number(li.total || 0), 0);
  const taxAmount = Math.round(subtotal * (rates.taxRate || 0));
  const islrAmount = Math.round(subtotal * (rates.islrRate || 0));
  const retIvaAmount = Math.round(subtotal * (rates.retentionIvaRate || 0));
  const igtfAmount = Math.round(subtotal * (rates.igtfRate || 0));
  const total = subtotal + taxAmount - islrAmount - retIvaAmount - igtfAmount;
  const paidAmount = Number(item.paid_amount || 0);
  const balanceDue = Number(item.balance_due || total - paidAmount || 0);

  const entity = getEntityFromItem(item);
  const entityName = entity ? entity.name || entity.business_name || "" : "";
  const entityDoc = entity ? entity.id_number || entity.rif || "" : "";
  const entityAddress = entity ? entity.address || "" : "";

  const paymentHistory = Array.isArray(item.payment_history) ? item.payment_history : [];

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "paid": return "Pagado";
      case "partial": return "Parcial";
      case "overdue": return "Vencido";
      default: return "Pendiente";
    }
  };

  // Sanitizar todos los textos
  const sStoreName = sanitizeText(storeName);
  const sRif = sanitizeText(rif);
  const sAddress = sanitizeText(address);
  const sPhone = sanitizeText(phone);
  const sEmail = sanitizeText(email);
  const sDocNumber = sanitizeText(item.document_number || "--");
  const sEntityName = sanitizeText(entityName);
  const sEntityDoc = sanitizeText(entityDoc);
  const sEntityAddress = sanitizeText(entityAddress);
  const sNotes = sanitizeText(item.notes || "Sin observaciones");

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.headerTitle}>{sStoreName}</Text>
            {sRif && <Text style={styles.headerSubtitle}>RIF: {sRif}{sAddress ? ` · ${sAddress}` : ""}</Text>}
            {sPhone && <Text style={styles.headerSubtitle}>Tel: {sPhone}{sEmail ? ` · ${sEmail}` : ""}</Text>}
          </View>
          <View style={styles.headerRight}>
            <Text style={styles.docType}>{activeTab === "receivables" ? "CUENTA POR COBRAR" : "CUENTA POR PAGAR"}</Text>
            <Text style={styles.docNumber}>N° {sDocNumber}</Text>
            <Text style={styles.docDate}>{formatDate(item.issue_date)}</Text>
          </View>
        </View>

        {/* Info Section */}
        <View style={styles.infoSection}>
          <View style={styles.entityInfo}>
            <Text style={styles.entityLabel}>{activeTab === "receivables" ? "CLIENTE" : "PROVEEDOR"}</Text>
            <Text style={styles.entityName}>{sEntityName || (activeTab === "receivables" ? "Cliente no especificado" : "Proveedor no especificado")}</Text>
            {sEntityDoc && <Text style={styles.entityDetail}>{activeTab === "receivables" ? "Cédula" : "RIF"}: {sEntityDoc}</Text>}
            {sEntityAddress && <Text style={styles.entityDetail}>{sEntityAddress}</Text>}
          </View>
          <View style={styles.docMeta}>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Vencimiento</Text>
              <Text style={styles.metaValue}>{formatDate(item.due_date)}</Text>
            </View>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Moneda</Text>
              <Text style={styles.metaValue}>{sanitizeText(currency)}</Text>
            </View>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Estado</Text>
              <Text style={styles.metaValue}>{getStatusLabel(item.status)}</Text>
            </View>
          </View>
        </View>

        {/* Table */}
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderCell, styles.colDescription]}>Descripción</Text>
            <Text style={[styles.tableHeaderCell, styles.colQuantity]}>Cant.</Text>
            <Text style={[styles.tableHeaderCell, styles.colUnitPrice]}>Precio Unit.</Text>
            <Text style={[styles.tableHeaderCell, styles.colTotal]}>Total</Text>
          </View>

          {items.length > 0 ? (
            items.map((item: any, index: number) => (
              <View key={index} style={styles.tableRow}>
                <Text style={[styles.tableCell, styles.colDescription]}>{sanitizeText(item.description)}</Text>
                <Text style={[styles.tableCellCenter, styles.colQuantity]}>{item.quantity}</Text>
                <Text style={[styles.tableCellRight, styles.colUnitPrice]}>
                  {formatDocCurrency(Number(item.unit_price || 0))}
                </Text>
                <Text style={[styles.tableCellRight, styles.colTotal]}>
                  {formatDocCurrency(Number(item.total || 0))}
                </Text>
              </View>
            ))
          ) : (
            <View style={styles.tableRow}>
              <Text style={[styles.tableCell, styles.colDescription]}>{sNotes}</Text>
              <Text style={[styles.tableCellCenter, styles.colQuantity]}>1</Text>
              <Text style={[styles.tableCellRight, styles.colUnitPrice]}>
                {formatDocCurrency(Number(item.total_amount || 0))}
              </Text>
              <Text style={[styles.tableCellRight, styles.colTotal]}>
                {formatDocCurrency(Number(item.total_amount || 0))}
              </Text>
            </View>
          )}
        </View>

        {/* Totals */}
        <View style={styles.totalsSection}>
          <View style={styles.totalsGrid}>
            <View style={styles.totalsRow}>
              <Text style={styles.totalsLabel}>Subtotal</Text>
              <Text style={styles.totalsValue}>{formatDocCurrency(subtotal)}</Text>
            </View>
            <View style={styles.totalsRow}>
              <Text style={styles.totalsLabel}>IVA ({Math.round((rates.taxRate || 0) * 100)}%)</Text>
              <Text style={styles.totalsValue}>{formatDocCurrency(taxAmount)}</Text>
            </View>
            {islrAmount > 0 && (
              <View style={styles.totalsRow}>
                <Text style={[styles.totalsLabel, { color: "#dc2626" }]}>
                  Ret. ISLR ({Math.round((rates.islrRate || 0) * 100)}%)
                </Text>
                <Text style={[styles.totalsValue, { color: "#dc2626" }]}>-{formatDocCurrency(islrAmount)}</Text>
              </View>
            )}
            {retIvaAmount > 0 && (
              <View style={styles.totalsRow}>
                <Text style={[styles.totalsLabel, { color: "#dc2626" }]}>
                  Ret. IVA ({Math.round((rates.retentionIvaRate || 0) * 100)}%)
                </Text>
                <Text style={[styles.totalsValue, { color: "#dc2626" }]}>-{formatDocCurrency(retIvaAmount)}</Text>
              </View>
            )}
            {igtfAmount > 0 && (
              <View style={styles.totalsRow}>
                <Text style={[styles.totalsLabel, { color: "#dc2626" }]}>
                  IGTF ({Math.round((rates.igtfRate || 0) * 100)}%)
                </Text>
                <Text style={[styles.totalsValue, { color: "#dc2626" }]}>-{formatDocCurrency(igtfAmount)}</Text>
              </View>
            )}
            <View style={styles.totalsRow}>
              <Text style={styles.totalsLabel}>Total factura</Text>
              <Text style={styles.totalsValue}>{formatDocCurrency(total)}</Text>
            </View>
            <View style={styles.totalsRow}>
              <Text style={styles.totalsLabel}>Pagos aplicados</Text>
              <Text style={styles.totalsValue}>{formatDocCurrency(paidAmount)}</Text>
            </View>
            <View style={styles.totalsTotal}>
              <Text style={styles.totalsTotalLabel}>Total a pagar</Text>
              <Text style={styles.totalsTotalValue}>{formatDocCurrency(balanceDue)}</Text>
            </View>
          </View>
        </View>

        {/* Payment History */}
        <View style={styles.paymentsSection}>
          <Text style={styles.paymentsTitle}>Historial de pagos</Text>
          {paymentHistory.length > 0 ? (
            paymentHistory.map((payment: any, index: number) => {
              const amount = Number(payment.amount || payment.paid_amount || 0);
              const date = payment.date ? new Date(payment.date).toLocaleDateString("es-VE") : "-";
              const note = sanitizeText(payment.note || payment.description || payment.method || "Pago registrado");
              return (
                <View key={index} style={styles.paymentRow}>
                  <Text style={styles.paymentDate}>{date}</Text>
                  <Text style={styles.paymentNote}>{note}</Text>
                  <Text style={styles.paymentAmount}>{formatDocCurrency(amount)}</Text>
                </View>
              );
            })
          ) : (
            <Text style={styles.noDataText}>Sin pagos registrados.</Text>
          )}
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerNotes}>{sNotes}</Text>
          <View>
            <Text style={{ color: "#9ca3af", marginBottom: 2 }}>
              Documento generado el {new Date().toLocaleDateString("es-VE", { day: "2-digit", month: "long", year: "numeric" })}
            </Text>
            <Text style={{ color: "#9ca3af" }}>
              {activeTab === "receivables" ? "CxC" : "CxP"} #{sDocNumber}
            </Text>
          </View>
        </View>
      </Page>
    </Document>
  );
};