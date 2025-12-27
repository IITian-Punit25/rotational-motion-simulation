import numpy as np
import matplotlib.pyplot as plt

torque = float(input("Torque applied = "))
moi = float(input("Moment of inertia of element = "))
timeStep = float(input("Time step for simulation = "))
totalSimulationTime = float(input("Total time of simulation = "))

#velocity after time t
def angularVelocityAtTimeT(initialAngularVel, torque, momentOfInertia, time):
    return (initialAngularVel + (torque/momentOfInertia)*time)

timeArr = np.linspace(0, totalSimulationTime, int(totalSimulationTime/timeStep))
angularVelocityArr = angularVelocityAtTimeT(0, torque, moi, timeArr)

angularPosition = 0.5 * (torque / moi) * timeArr**2
angularPosition = np.degrees(angularPosition)


rotationalKineticEnergy = (moi*(angularVelocityArr**2))/2


# ---------- Unwrap angular position (CRITICAL for rotation) ----------

plt.rcParams.update({
    "font.size": 20,
    "axes.labelsize": 20,
    "axes.titlesize": 20,
    "axes.linewidth": 1.2,
})

plt.figure(figsize=(9, 8))

ax1 = plt.subplot(3, 1, 1)
ax2 = plt.subplot(3, 1, 2, sharex=ax1)
ax3 = plt.subplot(3, 1, 3, sharex=ax1)

ax1.plot(
    timeArr,
    angularVelocityArr,
    linewidth=2,
    markersize = 5,
)
ax1.set_ylabel("Angular Velocity (rad/s)")
ax1.set_title("Rotational Dynamics vs Time")
ax1.grid(True, alpha=0.3)

ax2.plot(
    timeArr,
    angularPosition,
    linewidth=2,
    marker='o',
    markersize=5
)
ax2.set_ylabel("Angular Position (deg)")
ax2.grid(True, alpha=0.3)

ax3.plot(
    timeArr,
    rotationalKineticEnergy,
    linewidth=2,
    markersize=5,
)
ax3.set_xlabel("Time (s)")
ax3.set_ylabel("Rotational Kinetic Energy (J)")
ax3.grid(True, alpha=0.3)

plt.tight_layout()
plt.show()