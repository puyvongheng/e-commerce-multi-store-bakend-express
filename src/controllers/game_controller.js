
import { User } from "../models/User.js";

export const claimGameReward = async (req, res) => {
    try {
        const userId = req.session.user.id;
        const { gameName, score, coins } = req.body;

        // Calculate coins if not provided, or trust client (in a real app, calculate server-side)
        // Default conversion: 100 points = 1 coin
        const coinsToAdd = coins ? parseInt(coins) : Math.floor(score / 100);

        if (coinsToAdd <= 0) {
            return res.json({ success: true, message: "No coins earned", newCoins: 0 });
        }

        const user = await User.findByPk(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        const currentCoins = user.coins || 0;
        const newCoins = currentCoins + coinsToAdd;

        await user.update({ coins: newCoins });

        res.json({
            success: true,
            message: `You earned ${coinsToAdd} coins!`,
            newCoins: newCoins,
            earnedCoins: coinsToAdd
        });

    } catch (error) {
        console.error("Game Reward Error:", error);
        res.status(500).json({ success: false, message: "Failed to claim reward" });
    }
};
