export interface PhotoCrop {
  x: number;      // 0–100, CSS objectPosition X%
  y: number;      // 0–100, CSS objectPosition Y%
  scale: number;  // >= 1.0, CSS transform scale
}

/** Jedna fotka v galerii (nahrána uživatelem, ještě nemusí být v slotu) */
export interface LibraryPhoto {
  id: string;       // unikátní ID (generováno při přidání)
  blobUrl: string;
  file: File;
  portrait: boolean;  // detekováno z rozměrů
  width: number;
  height: number;
}

/** Stav jednoho foto-slotu v šabloně */
export interface SlotState {
  libraryPhotoId?: string;  // odkaz do LibraryPhoto
  s3Url?: string;           // po uploadu
  crop: PhotoCrop;
}

export interface EditorStore {
  library: LibraryPhoto[];
  slots: Map<string, SlotState>;
  /** Přidá soubory do galerie (s klientskou kompresí), vrátí přidané fotky */
  addFilesToLibrary: (files: FileList | File[]) => Promise<LibraryPhoto[]>;
  /** Přiřadí foto z galerie do slotu šablony */
  assignPhotoToSlot: (slotId: string, libraryPhotoId: string) => void;
  /** Aktualizuje crop (pozice/zoom) slotu */
  setCrop: (slotId: string, patch: Partial<PhotoCrop>) => void;
  /** Odstraní foto ze slotu (slot bude prázdný) */
  clearSlot: (slotId: string) => void;
  /** Vrátí src pro zobrazení v slotu (blobUrl z galerie nebo s3Url) */
  getSlotSrc: (slotId: string) => string | undefined;
  getSlotPhoto: (slotId: string) => LibraryPhoto | undefined;
}

export interface EditorContextValue extends EditorStore {
  isEditing: true;
}

/** Payload odesílaný na backend po kliknutí "Uložit" */
export interface WeddingConfigPayload {
  slug: string;
  templateId: string;
  photos: Array<{
    slotId: string;
    s3Url: string;
    crop: PhotoCrop;
    portrait?: boolean;
  }>;
}
