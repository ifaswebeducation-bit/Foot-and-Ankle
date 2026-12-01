import type { ConsentLanguage, ConsentRawFile } from "@/lib/types";

import hi_achilles_lengthening from "./hi/Achilles lengthening.json";
import hi_achilles_tendon_repair from "./hi/Achilles tendon repair.json";
import hi_ankle_arthroplasty from "./hi/Ankle arthroplasty.json";
import hi_ankle_arthroscopy from "./hi/Ankle arthroscopy.json";
import hi_ankle_fusion from "./hi/Ankle fusion.json";
import hi_blair_fusion from "./hi/Blair fusion.json";
import hi_brostr_m_procedure from "./hi/Broström procedure.json";
import hi_calcaneum_malunion from "./hi/Calcaneum malunion.json";
import hi_calcaneus_osteotomy from "./hi/Calcaneus osteotomy.json";
import hi_cavovarus_reconstruction from "./hi/Cavovarus reconstruction.json";
import hi_flatfoot_reconstruction from "./hi/Flatfoot reconstruction.json";
import hi_gastrocnemius_recession from "./hi/Gastrocnemius Recession.json";
import hi_hallux_valgus_varus from "./hi/Hallux valgus_varus.json";
import hi_ilizarov_deformity_correction from "./hi/Ilizarov deformity correction.json";
import hi_lisfranc_fusion from "./hi/Lisfranc fusion.json";
import hi_mortons_neuroma_excision from "./hi/Mortons Neuroma Excision.json";
import hi_oats_cartilage_procedure_for_osteochondral_defects from "./hi/OATS_Cartilage Procedure for Osteochondral Defects.json";
import hi_orif_calcaneus_fracture from "./hi/ORIF Calcaneus Fracture.json";
import hi_orif_malleolar_chaput_fracture from "./hi/ORIF Malleolar_Chaput Fracture.json";
import hi_orif_metatarsal_phalangeal_fractures from "./hi/ORIF Metatarsal_Phalangeal Fractures.json";
import hi_orif_midfoot_injury from "./hi/ORIF Midfoot Injury.json";
import hi_orif_pilon_fracture from "./hi/ORIF Pilon Fracture.json";
import hi_orif_talus_fracture from "./hi/ORIF Talus Fracture.json";
import hi_peroneal_tendon_dislocation from "./hi/Peroneal Tendon Dislocation.json";
import hi_plantar_fascia_release from "./hi/Plantar Fascia Release.json";
import hi_soft_tissue_procedures_skin_grafts_flaps from "./hi/Soft Tissue Procedures_Skin Grafts_Flaps.json";
import hi_subtalar_fusion from "./hi/Subtalar fusion.json";
import hi_ttc_fusion from "./hi/TTC Fusion.json";
import hi_talus_malunion from "./hi/Talus malunion.json";
import hi_tendon_transfer_surgery from "./hi/Tendon Transfer Surgery.json";
import hi_triple_arthrodesis from "./hi/Triple arthrodesis.json";

/**
 * Static registry of pre-translated consent JSON files.
 * Populated for Hindi (hi) and extensible for additional languages.
 */
export const TRANSLATED_CONSENTS: Partial<
  Record<Exclude<ConsentLanguage, "en">, Record<string, ConsentRawFile>>
> = {
  hi: {
    "achilles-lengthening": hi_achilles_lengthening as ConsentRawFile,
    "achilles-tendon-repair": hi_achilles_tendon_repair as ConsentRawFile,
    "ankle-arthroplasty": hi_ankle_arthroplasty as ConsentRawFile,
    "ankle-arthroscopy": hi_ankle_arthroscopy as ConsentRawFile,
    "ankle-fusion": hi_ankle_fusion as ConsentRawFile,
    "blair-fusion": hi_blair_fusion as ConsentRawFile,
    "brostr-m-procedure": hi_brostr_m_procedure as ConsentRawFile,
    "calcaneum-malunion": hi_calcaneum_malunion as ConsentRawFile,
    "calcaneus-osteotomy": hi_calcaneus_osteotomy as ConsentRawFile,
    "cavovarus-reconstruction": hi_cavovarus_reconstruction as ConsentRawFile,
    "flatfoot-reconstruction": hi_flatfoot_reconstruction as ConsentRawFile,
    "gastrocnemius-recession": hi_gastrocnemius_recession as ConsentRawFile,
    "hallux-valgus-varus": hi_hallux_valgus_varus as ConsentRawFile,
    "ilizarov-deformity-correction":
      hi_ilizarov_deformity_correction as ConsentRawFile,
    "lisfranc-fusion": hi_lisfranc_fusion as ConsentRawFile,
    "mortons-neuroma-excision": hi_mortons_neuroma_excision as ConsentRawFile,
    "oats-cartilage-procedure-for-osteochondral-defects":
      hi_oats_cartilage_procedure_for_osteochondral_defects as ConsentRawFile,
    "orif-calcaneus-fracture": hi_orif_calcaneus_fracture as ConsentRawFile,
    "orif-malleolar-chaput-fracture":
      hi_orif_malleolar_chaput_fracture as ConsentRawFile,
    "orif-metatarsal-phalangeal-fractures":
      hi_orif_metatarsal_phalangeal_fractures as ConsentRawFile,
    "orif-midfoot-injury": hi_orif_midfoot_injury as ConsentRawFile,
    "orif-pilon-fracture": hi_orif_pilon_fracture as ConsentRawFile,
    "orif-talus-fracture": hi_orif_talus_fracture as ConsentRawFile,
    "peroneal-tendon-dislocation":
      hi_peroneal_tendon_dislocation as ConsentRawFile,
    "plantar-fascia-release": hi_plantar_fascia_release as ConsentRawFile,
    "soft-tissue-procedures-skin-grafts-flaps":
      hi_soft_tissue_procedures_skin_grafts_flaps as ConsentRawFile,
    "subtalar-fusion": hi_subtalar_fusion as ConsentRawFile,
    "ttc-fusion": hi_ttc_fusion as ConsentRawFile,
    "talus-malunion": hi_talus_malunion as ConsentRawFile,
    "tendon-transfer-surgery": hi_tendon_transfer_surgery as ConsentRawFile,
    "triple-arthrodesis": hi_triple_arthrodesis as ConsentRawFile,
  },
};
