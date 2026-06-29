import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';

export type PlanItem = {
  id: string;
  title: string;
  description: string;
  type?: string;
};

export type PlanSection = {
  id: string;
  title: string;
  content: string;
  items: PlanItem[];
  has3D?: boolean;
};

type GamePlan = {
  title: string;
  overview: string;
  sections: PlanSection[];
};

export type ActiveQuestion = {
  question: string;
  suggestions: string[];
};

type PlanStore = {
  plan: GamePlan;
  images: Record<string, string>;
  activeQuestion: ActiveQuestion | null;
  setActiveQuestion: (question: ActiveQuestion | null) => void;
  addImage: (id: string, dataUri: string) => void;
  loadProject: (project: { plan: GamePlan; images?: Record<string, string> }) => void;
  exportProject: () => { plan: GamePlan; images: Record<string, string>; metadata: { exportedAt: string } };
  addSection: (section: PlanSection) => void;
  updateSection: (sectionId: string, data: Partial<PlanSection>) => void;
  removeSection: (sectionId: string) => void;
  addItem: (sectionId: string, item: PlanItem) => void;
  removeItem: (sectionId: string, itemId: string) => void;
  updateItem: (sectionId: string, itemId: string, data: Partial<PlanItem>) => void;
  updateSectionContent: (sectionId: string, content: string) => void;
};

export const initialPlan: GamePlan = {
  title: "Ratchet & Clank Arena Clone",
  overview: `A tightly-scoped arena shooter project. The weapons and the enemy AI are going to be the absolute meat of the coding effort.

This document serves as the primary technical design document (TDD) for the project. It outlines the core systems, architecture, and a phased roadmap for implementation.`,
  sections: [
    {
      id: "weapons",
      title: "1. The Weapon System",
      content: `A hybrid architecture using Object-Oriented Programming (OOP) principles and Unity's Component system to avoid unmanageable spaghetti code.

Instead of writing completely standalone custom scripts for every single weapon, we use a modular approach:
- **Universal Logic**: Handled by a base class.
- **Stats**: Handled by data containers.
- **Behavior**: Handled by modular firing scripts.`,
      has3D: true,
      items: [
        {
          id: uuidv4(),
          title: "The Interface / Base Class (`WeaponBase`)",
          description: "Create an abstract class `WeaponBase` (or interface `IWeapon`).\n\n**Responsibilities:**\n- Tracking current ammo and max ammo.\n- Managing cooldowns and fire rates.\n- Triggering the `FireDown`, `FireHeld`, and `FireUp` input events.\n- Playing universal sound and particle effects (e.g., muzzle flashes).\n- Handling IK (Inverse Kinematics) hooks for the player's hands.",
          type: "Architecture"
        },
        {
          id: uuidv4(),
          title: "Data Containers (`WeaponData`)",
          description: "Use `ScriptableObjects` to hold the stats for each weapon.\n\n**Fields:**\n- `Damage` (float)\n- `FireRate` (float)\n- `MaxAmmo` (int)\n- `StartingAmmo` (int)\n- `ProjectileSpeed` (float)\n- `ProjectilePrefab` (GameObject reference)\n- `MuzzleFlashPrefab` (GameObject reference)\n- `FireSound` (AudioClip)\n\nThis allows creating 10 different types of blasters without writing new code—just by tweaking the data.",
          type: "Data"
        },
        {
          id: uuidv4(),
          title: "HitscanBehavior",
          description: "For sniper/laser types.\n\n**Logic:**\n- Performs a `Physics.Raycast` from the camera center (or weapon muzzle).\n- Applies instant damage to any `IDamageable` hit.\n- Draws a `TrailRenderer` or `LineRenderer` from the muzzle to the hit point for visual feedback.",
          type: "Firing Behavior"
        },
        {
          id: uuidv4(),
          title: "ProjectileBehavior",
          description: "For standard blasters/rockets.\n\n**Logic:**\n- Instantiates the `ProjectilePrefab` at the muzzle.\n- Applies forward velocity using `Rigidbody.velocity`.\n- The projectile itself handles collision detection (`OnCollisionEnter`) and applies damage on impact.",
          type: "Firing Behavior"
        },
        {
          id: uuidv4(),
          title: "AoEBehavior",
          description: "For shotguns/explosions.\n\n**Logic:**\n- Uses `Physics.OverlapSphere` on impact or firing.\n- Applies damage to all targets within the radius, potentially with damage falloff based on distance.\n- Applies explosive force to rigidbodies for physics interactions.",
          type: "Firing Behavior"
        },
        {
          id: uuidv4(),
          title: "ContinuousBeamBehavior",
          description: "For flamethrowers/lightning guns.\n\n**Logic:**\n- Active while `FireHeld` is true.\n- Uses a continuous `BoxCast` or `SphereCast`.\n- Applies damage over time (DoT) using `Time.deltaTime`.\n- Manages looping audio and continuous particle emission.",
          type: "Firing Behavior"
        }
      ]
    },
    {
      id: "enemies",
      title: "2. Enemy AI & The Arena Loop",
      content: `An arena shooter lives and dies by how fun the enemies are to fight. The AI system must be robust, performant, and easily extensible.`,
      has3D: true,
      items: [
        {
          id: uuidv4(),
          title: "Pathfinding",
          description: "Unity's built-in **NavMesh** system will handle the heavy lifting of getting enemies around the arena without getting stuck on geometry.\n\n- Bake a NavMesh for the arena.\n- Use `NavMeshAgent` components on enemies for movement.",
          type: "System"
        },
        {
          id: uuidv4(),
          title: "State Machines (FSM)",
          description: "To keep AI code clean, implement a Finite State Machine (FSM). Even simple enemies need distinct states:\n\n- **Spawning**: Playing spawn animation, invulnerable.\n- **Idle**: Waiting for player detection.\n- **Chasing**: Moving towards the player using NavMesh.\n- **Attacking**: Playing attack animation, dealing damage.\n- **Dead**: Ragdoll or death animation, dropping bolts/health.",
          type: "Logic"
        },
        {
          id: uuidv4(),
          title: "The Wave Manager",
          description: "A central script (`WaveManager`) that handles the arena logic.\n\n**Responsibilities:**\n- Reads from a list (or `ScriptableObjects`) defining waves (e.g., *Wave 1: 10 Grunts. Wave 2: 15 Grunts, 2 Snipers*).\n- Tracks the number of active enemies.\n- Triggers the next wave when the count hits zero.\n- Handles UI updates (Wave X/Y, Enemies Remaining).",
          type: "Manager"
        }
      ]
    },
    {
      id: "player",
      title: "3. Player Controller & Movement",
      content: `A good 3rd-person controller with targeting, strafing, and special jumps is surprisingly complex to code smoothly. The goal is tight, responsive, arcade-like control reminiscent of Ratchet & Clank.`,
      items: [
        {
          id: uuidv4(),
          title: "The Rig (`CharacterController`)",
          description: "Use Unity's `CharacterController` component (rather than raw Rigidbodies) for tighter, more arcade-like control over the player's movement.\n\n- Handles slope limits, step offsets, and basic collision.\n- Requires manual gravity implementation (`velocity.y += gravity * Time.deltaTime`).",
          type: "Component"
        },
        {
          id: uuidv4(),
          title: "The Camera (`Cinemachine`)",
          description: "Do not write a custom camera script. Use Unity's **Cinemachine**.\n\n- **Exploration Mode**: Use a `CinemachineFreeLook` camera for standard 3rd-person movement.\n- **Strafe/Lock-on Mode**: Use a `CinemachineVirtualCamera` locked behind the player's shoulder when aiming/strafing.",
          type: "Component"
        },
        {
          id: uuidv4(),
          title: "Movement Abilities",
          description: "Core locomotion mechanics:\n\n- **Standard Run/Jump**: Basic movement relative to camera facing.\n- **Double Jump**: Essential for platforming and dodging shockwaves. Resets vertical velocity on second press.\n- **Helipack/Thrusterpack Glide**: Holding jump in the air slows descent (`velocity.y = Mathf.Max(velocity.y, glideFallSpeed)`).\n- **Strafe Mode**: Holding L2/Trigger locks the camera behind the player, changes movement to strafing (left/right/backwards while facing forward), and enables the targeting reticle.",
          type: "Mechanic"
        },
        {
          id: uuidv4(),
          title: "Melee Combat (The Wrench)",
          description: "Close-quarters fallback weapon.\n\n- **3-Hit Combo**: Standard ground attacks with slight forward momentum.\n- **Hyper-armor**: Player cannot be staggered during the swing animation.\n- **Comet-Strike**: Crouch + Attack performs an overhead smash with an AoE shockwave.",
          type: "Mechanic"
        }
      ]
    },
    {
      id: "roadmap",
      title: "Recommended Development Roadmap",
      content: `The sprints for this project laid out in order. This roadmap prioritizes getting a playable loop as quickly as possible.`,
      items: [
        {
          id: uuidv4(),
          title: "Phase 1: The Dummy Sandbox",
          description: "Get the core locomotion feeling right before adding combat.\n\n- **1.1**: Setup Unity Project & Input System (New Input System).\n- **1.2**: Implement `CharacterController` basic movement & gravity.\n- **1.3**: Integrate `CinemachineFreeLook` camera.\n- **1.4**: Implement Jump & Double Jump logic.\n- **1.5**: Implement Strafe Mode (camera shift, rotation lock).",
          type: "Phase"
        },
        {
          id: uuidv4(),
          title: "Phase 2: The Core Weapon Architecture",
          description: "Build the foundation for all future weapons.\n\n- **2.1**: Create `WeaponData` ScriptableObject.\n- **2.2**: Create `WeaponBase` class with ammo/cooldown logic.\n- **2.3**: Implement `ProjectileBehavior` and a basic Blaster prefab.\n- **2.4**: Hook up player input to fire the Blaster (shooting cubes).",
          type: "Phase"
        },
        {
          id: uuidv4(),
          title: "Phase 3: The Target Dummy",
          description: "Create a basic enemy capsule to test weapons against.\n\n- **3.1**: Implement `IDamageable` interface.\n- **3.2**: Create `Health` component.\n- **3.3**: Add visual feedback (flash red when hit).\n- **3.4**: Implement death logic (destroy object when health reaches zero).",
          type: "Phase"
        },
        {
          id: uuidv4(),
          title: "Phase 4: The AI Brain",
          description: "Make the enemies fight back.\n\n- **4.1**: Set up the NavMesh in the test arena.\n- **4.2**: Implement the FSM (Idle, Chase, Attack).\n- **4.3**: Get the enemy to chase the player using `NavMeshAgent`.\n- **4.4**: Deal damage to the player on collision or via simple projectile.",
          type: "Phase"
        },
        {
          id: uuidv4(),
          title: "Phase 5: The Wave Spawner",
          description: "Build the core gameplay loop.\n\n- **5.1**: Create `WaveManager` script.\n- **5.2**: Define wave data structures (ScriptableObjects).\n- **5.3**: Implement enemy spawning logic at designated spawn points.\n- **5.4**: Track active enemies and trigger the next wave when clear.",
          type: "Phase"
        },
        {
          id: uuidv4(),
          title: "Phase 6: The Arsenal & Polish",
          description: "Now that the loop works, spend your time building out the fun stuff.\n\n- **6.1**: Implement `HitscanBehavior` (Sniper).\n- **6.2**: Implement `AoEBehavior` (Bomb Glove/Shotgun).\n- **6.3**: Add diverse enemy types (Ranged, Brute, Swarm).\n- **6.4**: Add particle effects, sound effects, and UI polish.",
          type: "Phase"
        }
      ]
    }
  ]
};

export const usePlanStore = create<PlanStore>((set, get) => ({
  plan: initialPlan,
  images: {},
  activeQuestion: null,
  setActiveQuestion: (question) => set({ activeQuestion: question }),
  addImage: (id, dataUri) => set((state) => ({ images: { ...state.images, [id]: dataUri } })),
  loadProject: (project) => set(() => ({ plan: project.plan, images: project.images || {}, activeQuestion: null })),
  exportProject: () => ({ plan: get().plan, images: get().images, metadata: { exportedAt: new Date().toISOString() } }),
  addSection: (section) => set((state) => ({ plan: { ...state.plan, sections: [...state.plan.sections, section] } })),
  updateSection: (sectionId, data) => set((state) => ({
    plan: {
      ...state.plan,
      sections: state.plan.sections.map(sec => sec.id === sectionId ? { ...sec, ...data } : sec)
    }
  })),
  removeSection: (sectionId) => set((state) => ({
    plan: {
      ...state.plan,
      sections: state.plan.sections.filter(sec => sec.id !== sectionId)
    }
  })),
  addItem: (sectionId, item) => set((state) => ({
    plan: {
      ...state.plan,
      sections: state.plan.sections.map(sec => 
        sec.id === sectionId 
          ? { ...sec, items: [...sec.items, item] }
          : sec
      )
    }
  })),
  removeItem: (sectionId, itemId) => set((state) => ({
    plan: {
      ...state.plan,
      sections: state.plan.sections.map(sec => 
        sec.id === sectionId 
          ? { ...sec, items: sec.items.filter(i => i.id !== itemId) }
          : sec
      )
    }
  })),
  updateItem: (sectionId, itemId, data) => set((state) => ({
    plan: {
      ...state.plan,
      sections: state.plan.sections.map(sec => 
        sec.id === sectionId 
          ? { ...sec, items: sec.items.map(i => i.id === itemId ? { ...i, ...data } : i) }
          : sec
      )
    }
  })),
  updateSectionContent: (sectionId, content) => set((state) => ({
    plan: {
      ...state.plan,
      sections: state.plan.sections.map(sec => 
        sec.id === sectionId 
          ? { ...sec, content }
          : sec
      )
    }
  }))
}));

// Persistence key and simple debounced autosave to localStorage
const STORAGE_KEY = 'tdd_planner.project.v1';
let saveTimer: number | null = null;

usePlanStore.subscribe((state) => {
  if (saveTimer) {
    window.clearTimeout(saveTimer);
  }
  saveTimer = window.setTimeout(() => {
    try {
      const payload = JSON.stringify({ plan: state.plan, images: state.images });
      localStorage.setItem(STORAGE_KEY, payload);
    } catch (e) {
      // Ignore storage errors
      // console.warn('Failed to autosave project', e);
    }
  }, 300);
});

export function initFromLocalStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.plan) {
      usePlanStore.getState().loadProject({ plan: parsed.plan, images: parsed.images || {} });
      return true;
    }
  } catch (e) {
    // ignore
  }
  return false;
}
